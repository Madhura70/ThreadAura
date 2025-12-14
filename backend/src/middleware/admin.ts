import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    // Check if user has admin role
    // Note: We need to ensure the user object from the token/database includes the role
    // For now, we'll assume the token verification attaches the full user or we fetch it
    // If the token only has id/email, we might need to fetch the user here or ensure login includes role in token

    // For MVP, let's assume we'll update the login to include role in token, 
    // or we fetch the user in the authenticateToken middleware.
    // Let's check if req.user has role property.

    const userRole = (req.user as any).role;

    if (userRole !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    next();
};
