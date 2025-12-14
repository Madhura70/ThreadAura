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
const bullmq_1 = require("bullmq");
const auth_1 = require("../middleware/auth");
const email_1 = require("../services/email");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// Redis connection for BullMQ
const redisConnection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
};
const orderQueue = new bullmq_1.Queue('order-processing', {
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
router.post('/create', auth_1.optionalAuthenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { items, total, customerInfo } = req.body;
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        // Create order in DB with payment_pending status
        const order = yield prisma.order.create({
            data: {
                total,
                status: 'payment_pending',
                userId: userId || undefined,
                customerName: customerInfo === null || customerInfo === void 0 ? void 0 : customerInfo.name,
                customerEmail: customerInfo === null || customerInfo === void 0 ? void 0 : customerInfo.email,
                customerPhone: customerInfo === null || customerInfo === void 0 ? void 0 : customerInfo.phone,
                shippingAddress: (customerInfo === null || customerInfo === void 0 ? void 0 : customerInfo.address) ? `${customerInfo.address}, ${customerInfo.city}, ${customerInfo.state} ${customerInfo.zipCode}` : undefined,
                items: {
                    create: items.map((item) => ({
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
            yield (0, email_1.sendOrderConfirmation)(order.customerEmail, order.id, order.total, order.items);
        }
        res.json(order);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create order' });
    }
}));
// Get user orders
router.get('/my-orders', auth_1.authenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId)
            return res.status(401).json({ error: 'Unauthorized' });
        const orders = yield prisma.order.findMany({
            where: { userId },
            include: { items: true, statusHistory: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
}));
// Get order by ID
router.get('/:orderId', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const order = yield prisma.order.findUnique({
            where: { id: req.params.orderId },
            include: { items: true, statusHistory: true }
        });
        if (!order)
            return res.status(404).json({ error: 'Order not found' });
        res.json(order);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
}));
exports.default = router;
