import express from 'express';
import { PrismaClient } from '@prisma/client';
import { Queue } from 'bullmq';
import { authenticateToken, optionalAuthenticateToken, AuthRequest } from '../middleware/auth';
import { sendOrderConfirmation } from '../services/email';

const router = express.Router();
const prisma = new PrismaClient();

// Redis connection for BullMQ
const redisConnection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
};

const orderQueue = new Queue('order-processing', {
    connection: redisConnection,
    defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: true,
    }
});

orderQueue.on('error', (err) => {
    // Log error but don't crash
    console.error('Redis Queue Error:', err.message);
});


// Create order (supports both authenticated and guest users)
router.post('/create', optionalAuthenticateToken, async (req: AuthRequest, res) => {
    try {
        const { items, total, customerInfo } = req.body;
        const userId = req.user?.id;

        // Create order in DB with payment_pending status
        const order = await prisma.order.create({
            data: {
                total,
                status: 'payment_pending',
                userId: userId || undefined,
                customerName: customerInfo?.name,
                customerEmail: customerInfo?.email,
                customerPhone: customerInfo?.phone,
                shippingAddress: customerInfo?.address ? `${customerInfo.address}, ${customerInfo.city}, ${customerInfo.state} ${customerInfo.zipCode}` : undefined,
                items: {
                    create: items.map((item: any) => ({
                        productId: item.productId,
                        designId: item.designId,
                        quantity: item.quantity,
                        price: item.price
                    }))
                },
                statusHistory: {
                    create: { status: 'payment_pending' }
                }
            },
            include: { items: true }
        });

        // Note: Order will be queued for processing after successful payment via webhook

        // Send order confirmation email
        if (order.customerEmail) {
            // We pass items from request body as they might contain more info, or just use order.items
            // For better product names, we would need to fetch products, but for now we'll rely on the template's fallback
            await sendOrderConfirmation(order.customerEmail, order.id, order.total, order.items);
        }

        res.json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

// Get user orders
router.get('/my-orders', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const orders = await prisma.order.findMany({
            where: { userId },
            include: { items: true, statusHistory: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Get order by ID
router.get('/:orderId', async (req, res) => {
    try {
        const order = await prisma.order.findUnique({
            where: { id: req.params.orderId },
            include: { items: true, statusHistory: true }
        });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

export default router;
