import express from 'express';
import { PrismaClient } from '@prisma/client';
import { calculatePrice, PriceInput } from '../services/priceCalculator';

const router = express.Router();
const prisma = new PrismaClient();

// Validate design data
router.post('/validate', (req, res) => {
    const { data } = req.body;
    if (!data || typeof data !== 'object') {
        return res.status(400).json({ valid: false, error: 'Invalid design data' });
    }
    res.json({ valid: true });
});

// Calculate price
router.post('/calculate-price', (req, res) => {
    try {
        const input: PriceInput = req.body;
        const breakdown = calculatePrice(input);
        res.json(breakdown);
    } catch (error) {
        res.status(400).json({ error: 'Calculation failed' });
    }
});

// Save design
router.post('/', async (req, res) => {
    try {
        const { data, previewUrl, productId } = req.body;

        console.log('Saving design with productId:', productId);

        if (!productId) {
            return res.status(400).json({ error: 'productId is required' });
        }

        const design = await prisma.design.create({
            data: {
                canvasData: JSON.stringify(data),
                previewUrl,
                productId
            }
        });
        res.json(design);
    } catch (error) {
        console.error('Error saving design:', error);
        res.status(500).json({ error: 'Failed to save design', details: error instanceof Error ? error.message : 'Unknown error' });
    }
});

export default router;
