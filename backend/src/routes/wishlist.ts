import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get user's wishlist
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const wishlist = await prisma.wishlist.findMany({
            where: { userId },
            include: { product: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json(wishlist);
    } catch (error) {
        console.error('Error fetching wishlist:', error);
        res.status(500).json({ error: 'Failed to fetch wishlist' });
    }
});

// Add to wishlist
router.post('/add', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        const { productId } = req.body;

        if (!userId) return res.status(401).json({ error: 'Unauthorized' });
        if (!productId) return res.status(400).json({ error: 'Product ID is required' });

        // Check if already in wishlist
        const existing = await prisma.wishlist.findUnique({
            where: {
                userId_productId: {
                    userId,
                    productId
                }
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'Product already in wishlist' });
        }

        const wishlistItem = await prisma.wishlist.create({
            data: {
                userId,
                productId
            },
            include: { product: true }
        });

        res.json(wishlistItem);
    } catch (error) {
        console.error('Error adding to wishlist:', error);
        res.status(500).json({ error: 'Failed to add to wishlist' });
    }
});

// Remove from wishlist
router.delete('/remove/:productId', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        const { productId } = req.params;

        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        await prisma.wishlist.delete({
            where: {
                userId_productId: {
                    userId,
                    productId
                }
            }
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Error removing from wishlist:', error);
        res.status(500).json({ error: 'Failed to remove from wishlist' });
    }
});

export default router;
