"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const stripe_1 = __importDefault(require("stripe"));
const auth_1 = require("../middleware/auth");
const email_1 = require("../services/email");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// Initialize Stripe
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY || '');
// Create Payment Intent
router.post('/create-intent', auth_1.optionalAuthenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { amount, orderId, customerEmail } = req.body;
        if (!amount || !orderId) {
            return res.status(400).json({ error: 'Amount and orderId are required' });
        }
        // Verify order exists
        const order = yield prisma.order.findUnique({
            where: { id: orderId }
        });
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        // Create Payment Intent
        const paymentIntent = yield stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency: 'usd',
            metadata: {
                orderId: orderId,
                userId: ((_a = req.user) === null || _a === void 0 ? void 0 : _a.id) || 'guest'
            },
            receipt_email: customerEmail || order.customerEmail || undefined,
            automatic_payment_methods: {
                enabled: true,
            },
        });
        // Update order with payment intent ID
        yield prisma.order.update({
            where: { id: orderId },
            data: {
                paymentIntentId: paymentIntent.id,
                paymentStatus: 'pending'
            }
        });
        res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id
        });
    }
    catch (error) {
        console.error('Payment Intent creation error:', error);
        res.status(500).json({ error: error.message || 'Failed to create payment intent' });
    }
}));
// Stripe Webhook Handler
router.post('/webhook', express_1.default.raw({ type: 'application/json' }), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!sig || !webhookSecret) {
        return res.status(400).send('Webhook signature or secret missing');
    }
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    }
    catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    // Handle the event
    try {
        switch (event.type) {
            case 'payment_intent.succeeded': {
                const paymentIntent = event.data.object;
                const orderId = paymentIntent.metadata.orderId;
                if (orderId) {
                    // Update order status
                    yield prisma.order.update({
                        where: { id: orderId },
                        data: {
                            paymentStatus: 'succeeded',
                            status: 'paid',
                            paidAt: new Date(),
                            paymentMethod: paymentIntent.payment_method_types[0] || 'card'
                        }
                    });
                    // Add status history
                    yield prisma.orderStatusHistory.create({
                        data: {
                            orderId: orderId,
                            status: 'paid'
                        }
                    });
                    console.log(`Payment succeeded for order ${orderId}`);
                    // Send payment receipt email
                    if (paymentIntent.receipt_email) {
                        yield (0, email_1.sendPaymentReceipt)(paymentIntent.receipt_email, orderId, paymentIntent.amount / 100);
                    }
                }
                break;
            }
            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object;
                const orderId = paymentIntent.metadata.orderId;
                if (orderId) {
                    yield prisma.order.update({
                        where: { id: orderId },
                        data: {
                            paymentStatus: 'failed',
                            status: 'payment_failed'
                        }
                    });
                    yield prisma.orderStatusHistory.create({
                        data: {
                            orderId: orderId,
                            status: 'payment_failed'
                        }
                    });
                    console.log(`Payment failed for order ${orderId}`);
                }
                break;
            }
            case 'payment_intent.canceled': {
                const paymentIntent = event.data.object;
                const orderId = paymentIntent.metadata.orderId;
                if (orderId) {
                    yield prisma.order.update({
                        where: { id: orderId },
                        data: {
                            paymentStatus: 'canceled',
                            status: 'canceled'
                        }
                    });
                    console.log(`Payment canceled for order ${orderId}`);
                }
                break;
            }
            default:
                console.log(`Unhandled event type: ${event.type}`);
        }
        res.json({ received: true });
    }
    catch (error) {
        console.error('Webhook processing error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
}));
exports.default = router;
