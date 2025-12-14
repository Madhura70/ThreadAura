import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { requireAdmin } from '../middleware/admin';

const router = express.Router();
const prisma = new PrismaClient();

// Get all products
router.get('/', async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Get product by ID
router.get('/:id', async (req, res) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: req.params.id },
        });
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

// Create Product (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
        const { name, description, basePrice, maxEmbroideryArea, imageUrl } = req.body;

        if (!name || !basePrice) {
            return res.status(400).json({ error: 'Name and base price are required' });
        }

        const product = await prisma.product.create({
            data: {
                name,
                description: description || '',
                basePrice: parseFloat(basePrice),
                maxEmbroideryArea: parseInt(maxEmbroideryArea) || 0,
                imageUrl
            }
        });

        res.json(product);
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// Update Product (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const { name, description, basePrice, maxEmbroideryArea, imageUrl } = req.body;

        const product = await prisma.product.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(description !== undefined && { description }),
                ...(basePrice && { basePrice: parseFloat(basePrice) }),
                ...(maxEmbroideryArea && { maxEmbroideryArea: parseInt(maxEmbroideryArea) }),
                ...(imageUrl !== undefined && { imageUrl })
            }
        });

        res.json(product);
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Delete Product (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        await prisma.product.delete({
            where: { id }
        });
        res.json({ success: true });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

export default router;
