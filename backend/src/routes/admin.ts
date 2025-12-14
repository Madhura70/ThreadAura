import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { requireAdmin } from '../middleware/admin';

const router = express.Router();
const prisma = new PrismaClient();

// Apply admin middleware to all routes
router.use(authenticateToken, requireAdmin);

// Dashboard Stats
router.get('/stats', async (req: AuthRequest, res) => {
    try {
        const [totalOrders, totalRevenue, totalProducts, totalUsers] = await Promise.all([
            prisma.order.count(),
            prisma.order.aggregate({
                _sum: { total: true }
            }),
            prisma.product.count(),
            prisma.user.count()
        ]);

        // Get recent orders
        const recentOrders = await prisma.order.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { name: true, email: true } } }
        });

        res.json({
            totalOrders,
            totalRevenue: totalRevenue._sum.total || 0,
            totalProducts,
            totalUsers,
            recentOrders
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// Get All Orders (with pagination and filtering)
router.get('/orders', async (req: AuthRequest, res) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const status = req.query.status as string;
        const skip = (page - 1) * limit;

        const where = status ? { status } : {};

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { name: true, email: true } },
                    items: true
                }
            }),
            prisma.order.count({ where })
        ]);

        res.json({
            orders,
            pagination: {
                total,
                pages: Math.ceil(total / limit),
                current: page
            }
        });
    } catch (error) {
        console.error('Orders error:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Update Order Status
router.put('/orders/:id/status', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }

        const order = await prisma.order.update({
            where: { id },
            data: {
                status,
                statusHistory: {
                    create: { status }
                }
            }
        });

        res.json(order);
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
});

// Get All Users
router.get('/users', async (req: AuthRequest, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                _count: {
                    select: { orders: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(users);
    } catch (error) {
        console.error('Users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

export default router;
