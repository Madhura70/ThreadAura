import { Worker } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

const redisConnection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
};

const worker = new Worker('order-processing', async (job) => {
    console.log(`Processing job ${job.id} for order ${job.data.orderId}`);

    const { orderId } = job.data;

    try {
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Update order history
        await prisma.orderStatusHistory.create({
            data: {
                orderId,
                status: 'in_queue'
            }
        });

        console.log(`Order ${orderId} status updated to in_queue`);
    } catch (error) {
        console.error(`Failed to process order ${orderId}`, error);
        throw error;
    }
}, { connection: redisConnection });

console.log('Worker started');
