const axios = require('axios');
const stripe = require('stripe');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const API_URL = 'http://localhost:4000/api';
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

if (!STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SECRET) {
    console.error('Missing Stripe keys in .env');
    process.exit(1);
}

const stripeClient = stripe(STRIPE_SECRET_KEY);

async function testPaymentFlow() {
    try {
        console.log('Starting Payment Flow Test...');

        // 1. Create a test order (simulated)
        // We'll just create a payment intent directly for a "fake" order ID first to test the intent creation
        // But to test the webhook fully, we need a real order in the DB.
        // So let's use the same logic as test-orders.js to create an order first.

        // Authenticate
        console.log('1. Authenticating...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'test_order_user@example.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };

        // Create Order
        console.log('2. Creating Order...');
        // We need a product/design first. Assuming they exist from previous tests or we create them.
        // For simplicity, let's assume the previous test left some data or we can just create a "dummy" order if the backend allows it.
        // Actually, the backend requires valid product IDs.
        // Let's create a product and design quickly.

        // Note: We can't easily create product/design via API without admin token.
        // Let's login as admin.
        const adminLoginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@threadpro.com',
            password: 'adminpassword'
        });
        const adminToken = adminLoginRes.data.token;
        const adminHeaders = { Authorization: `Bearer ${adminToken}` };

        const productRes = await axios.post(`${API_URL}/products`, {
            name: 'Payment Test Product',
            description: 'Test',
            basePrice: 10,
            maxEmbroideryArea: 100
        }, { headers: adminHeaders });
        const productId = productRes.data.id;

        // Create Design (we need a design ID for the order)
        // We don't have a public API to create designs easily without canvas data, but saveDesign does it.
        const designRes = await axios.post(`${API_URL}/designs`, {
            productId,
            data: '{}',
            previewUrl: 'http://example.com/img.png'
        }, { headers });
        const designId = designRes.data.id;

        const orderRes = await axios.post(`${API_URL}/orders/create`, {
            items: [{ productId, designId, quantity: 1, price: 10 }],
            total: 10,
            customerInfo: { name: 'Payment Tester', email: 'test@example.com' }
        }, { headers });
        const orderId = orderRes.data.id;
        console.log(`   Order created: ${orderId}`);

        // 2. Create Payment Intent
        console.log('3. Creating Payment Intent...');
        const intentRes = await axios.post(`${API_URL}/payment/create-intent`, {
            amount: 10,
            orderId: orderId
        }, { headers });
        const paymentIntentId = intentRes.data.paymentIntentId;
        console.log(`   Payment Intent created: ${paymentIntentId}`);

        // 3. Simulate Webhook (Success)
        console.log('4. Simulating Webhook (Success)...');
        const payload = {
            id: 'evt_test_webhook',
            object: 'event',
            type: 'payment_intent.succeeded',
            data: {
                object: {
                    id: paymentIntentId,
                    object: 'payment_intent',
                    amount: 1000,
                    status: 'succeeded',
                    metadata: { orderId: orderId },
                    payment_method_types: ['card'],
                    receipt_email: 'test@example.com'
                }
            }
        };
        const payloadString = JSON.stringify(payload);
        const signature = stripe.webhooks.generateTestHeaderString({
            payload: payloadString,
            secret: STRIPE_WEBHOOK_SECRET,
        });

        await axios.post(`${API_URL}/payment/webhook`, payloadString, {
            headers: {
                'Stripe-Signature': signature,
                'Content-Type': 'application/json'
            }
        });
        console.log('   Webhook sent.');

        // 4. Verify Order Status
        console.log('5. Verifying Order Status (Paid)...');
        const orderCheck = await axios.get(`${API_URL}/orders/${orderId}`, { headers });
        if (orderCheck.data.status !== 'paid') {
            throw new Error(`Expected status 'paid', got '${orderCheck.data.status}'`);
        }
        console.log('   Order status verified: paid');

        // 5. Simulate Webhook (Failure) - on a NEW order
        console.log('6. Testing Failure Scenario...');
        // Create another order
        const orderRes2 = await axios.post(`${API_URL}/orders/create`, {
            items: [{ productId, designId, quantity: 1, price: 10 }],
            total: 10,
            customerInfo: { name: 'Fail Tester', email: 'fail@example.com' }
        }, { headers });
        const orderId2 = orderRes2.data.id;

        const intentRes2 = await axios.post(`${API_URL}/payment/create-intent`, {
            amount: 10,
            orderId: orderId2
        }, { headers });
        const paymentIntentId2 = intentRes2.data.paymentIntentId;

        const failPayload = {
            id: 'evt_test_fail',
            object: 'event',
            type: 'payment_intent.payment_failed',
            data: {
                object: {
                    id: paymentIntentId2,
                    object: 'payment_intent',
                    metadata: { orderId: orderId2 },
                    last_payment_error: { message: 'Test failure' }
                }
            }
        };
        const failPayloadString = JSON.stringify(failPayload);
        const failSignature = stripe.webhooks.generateTestHeaderString({
            payload: failPayloadString,
            secret: STRIPE_WEBHOOK_SECRET,
        });

        await axios.post(`${API_URL}/payment/webhook`, failPayloadString, {
            headers: {
                'Stripe-Signature': failSignature,
                'Content-Type': 'application/json'
            }
        });

        const orderCheck2 = await axios.get(`${API_URL}/orders/${orderId2}`, { headers });
        if (orderCheck2.data.status !== 'payment_failed') {
            throw new Error(`Expected status 'payment_failed', got '${orderCheck2.data.status}'`);
        }
        console.log('   Order status verified: payment_failed');

        console.log('Payment Flow Test Completed Successfully!');

    } catch (error) {
        console.error('Test Failed:', error.response ? error.response.data : error.message);
        process.exit(1);
    }
}

testPaymentFlow();
