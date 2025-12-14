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
const bullmq_1 = require("bullmq");
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const prisma = new client_1.PrismaClient();
const redisConnection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
};
const worker = new bullmq_1.Worker('order-processing', (job) => __awaiter(void 0, void 0, void 0, function* () {
    console.log(`Processing job ${job.id} for order ${job.data.orderId}`);
    const { orderId } = job.data;
    try {
        // Simulate processing time
        yield new Promise(resolve => setTimeout(resolve, 1000));
        // Update order history
        yield prisma.orderStatusHistory.create({
            data: {
                orderId,
                status: 'in_queue'
            }
        });
        console.log(`Order ${orderId} status updated to in_queue`);
    }
    catch (error) {
        console.error(`Failed to process order ${orderId}`, error);
        throw error;
    }
}), { connection: redisConnection });
console.log('Worker started');
