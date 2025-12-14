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
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// Apply admin middleware to all routes
router.use(auth_1.authenticateToken, admin_1.requireAdmin);
// Dashboard Stats
router.get('/stats', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [totalOrders, totalRevenue, totalProducts, totalUsers] = yield Promise.all([
            prisma.order.count(),
            prisma.order.aggregate({
                _sum: { total: true }
            }),
            prisma.product.count(),
            prisma.user.count()
        ]);
        // Get recent orders
        const recentOrders = yield prisma.order.findMany({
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
    }
    catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
}));
// Get All Orders (with pagination and filtering)
router.get('/orders', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const skip = (page - 1) * limit;
        const where = status ? { status } : {};
        const [orders, total] = yield Promise.all([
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
    }
    catch (error) {
        console.error('Orders error:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
}));
// Update Order Status
router.put('/orders/:id/status', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        const order = yield prisma.order.update({
            where: { id },
            data: {
                status,
                statusHistory: {
                    create: { status }
                }
            }
        });
        res.json(order);
    }
    catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
}));
// Get All Users
router.get('/users', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield prisma.user.findMany({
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
    }
    catch (error) {
        console.error('Users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
}));
exports.default = router;
