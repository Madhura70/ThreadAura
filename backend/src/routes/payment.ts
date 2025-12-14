import express from 'express';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';
import { authenticateToken, optionalAuthenticateToken, AuthRequest } from '../middleware/auth';
import { sendPaymentReceipt } from '../services/email';

const router = express.Router();
const prisma = new PrismaClient();

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

// Create Payment Intent
router.post('/create-intent', optionalAuthenticateToken, async (req: AuthRequest, res) => {
    try {
        const { amount, orderId, customerEmail } = req.body;

        if (!amount || !orderId) {
            return res.status(400).json({ error: 'Amount and orderId are required' });
        }

        // Verify order exists
        const order = await prisma.order.findUnique({
            where: { id: orderId }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        // Create Payment Intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency: 'usd',
            metadata: {
                orderId: orderId,
                userId: req.user?.id || 'guest'
            },
            receipt_email: customerEmail || order.customerEmail || undefined,
            automatic_payment_methods: {
                enabled: true,
            },
        });

        // Update order with payment intent ID
        await prisma.order.update({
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
    } catch (error: any) {
        console.error('Payment Intent creation error:', error);
        res.status(500).json({ error: error.message || 'Failed to create payment intent' });
    }
});

// Stripe Webhook Handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !webhookSecret) {
        return res.status(400).send('Webhook signature or secret missing');
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    try {
        switch (event.type) {
            case 'payment_intent.succeeded': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = paymentIntent.metadata.orderId;

                if (orderId) {
                    // Update order status
                    await prisma.order.update({
                        where: { id: orderId },
                        data: {
                            paymentStatus: 'succeeded',
                            status: 'paid',
                            paidAt: new Date(),
                            paymentMethod: paymentIntent.payment_method_types[0] || 'card'
                        }
                    });

                    // Add status history
                    await prisma.orderStatusHistory.create({
                        data: {
                            orderId: orderId,
                            status: 'paid'
                        }
                    });

                    console.log(`Payment succeeded for order ${orderId}`);

                    // Send payment receipt email
                    if (paymentIntent.receipt_email) {
                        await sendPaymentReceipt(
                            paymentIntent.receipt_email,
                            orderId,
                            paymentIntent.amount / 100
                        );
                    }
                }
                break;
            }

            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = paymentIntent.metadata.orderId;

                if (orderId) {
                    await prisma.order.update({
                        where: { id: orderId },
                        data: {
                            paymentStatus: 'failed',
                            status: 'payment_failed'
                        }
                    });

                    await prisma.orderStatusHistory.create({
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
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = paymentIntent.metadata.orderId;

                if (orderId) {
                    await prisma.order.update({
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
    } catch (error: any) {
        console.error('Webhook processing error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
});

export default router;
