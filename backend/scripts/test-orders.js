const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const API_URL = 'http://localhost:4000/api';
const EMAIL = 'test_order_user@example.com';
const PASSWORD = 'password123';

const prisma = new PrismaClient();

async function testOrderTracking() {
    try {
        // 0. Setup Data (Product & Design)
        console.log('0. Setting up test data...');
        const product = await prisma.product.create({
            data: {
                name: 'Test Product',
                description: 'Test Description',
                basePrice: 20.00,
                maxEmbroideryArea: 100
            }
        });
        const design = await prisma.design.create({
            data: {
                productId: product.id,
                canvasData: '{}',
                previewUrl: 'http://example.com/preview.png'
            }
        });
        console.log('   Test data created.');

        // 1. Authenticate
        console.log('1. Authenticating...');
        let token;
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, { email: EMAIL, password: PASSWORD });
            token = loginRes.data.token;
        } catch (e) {
            const signupRes = await axios.post(`${API_URL}/auth/signup`, {
                email: EMAIL,
                password: PASSWORD,
                name: 'Order Tester',
                phone: '555-9999'
            });
            token = signupRes.data.token;
        }
        console.log('   Authenticated.');
        const headers = { Authorization: `Bearer ${token}` };

        // 2. Create Order
        console.log('2. Creating Order...');
        const orderData = {
            items: [
                { productId: product.id, designId: design.id, quantity: 1, price: 29.99 }
            ],
            total: 29.99,
            customerInfo: {
                name: 'Order Tester',
                email: EMAIL,
                phone: '555-9999',
                address: '123 Order St',
                city: 'Order City',
                state: 'OS',
                zipCode: '11111'
            }
        };
        const createRes = await axios.post(`${API_URL}/orders/create`, orderData, { headers });
        const orderId = createRes.data.id;
        console.log('   Order created:', orderId);

        // 3. Get My Orders
        console.log('3. Fetching My Orders...');
        const myOrdersRes = await axios.get(`${API_URL}/orders/my-orders`, { headers });
        const myOrder = myOrdersRes.data.find(o => o.id === orderId);
        if (!myOrder) throw new Error('Order not found in history');
        console.log('   Order found in history.');

        // 4. Get Order Details
        console.log('4. Fetching Order Details...');
        const detailsRes = await axios.get(`${API_URL}/orders/${orderId}`, { headers });
        if (detailsRes.data.id !== orderId) throw new Error('Order ID mismatch');
        if (detailsRes.data.items.length !== 1) throw new Error('Incorrect item count');
        console.log('   Order details verified.');

        // Cleanup
        await prisma.orderItem.deleteMany({ where: { orderId } });
        await prisma.order.delete({ where: { id: orderId } });
        await prisma.design.delete({ where: { id: design.id } });
        await prisma.product.delete({ where: { id: product.id } });

    } catch (error) {
        console.error('Test failed:', error.response ? error.response.data : error.message);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

testOrderTracking();
