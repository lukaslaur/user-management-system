const jwt = require('jsonwebtoken');
const db = require('../db');

async function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                message: 'Authentication required' 
            });
        }

        const token = authHeader.split(' ')[1];
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const [users] = await db.execute(
            'SELECT id, status FROM users WHERE id = ?',
            [decoded.userId]
        );
        
        if (users.length === 0) {
            return res.status(401).json({ 
                message: 'User not found. Please login again.' 
            });
        }
        
        if (users[0].status === 'blocked') {
            return res.status(403).json({ 
                message: 'Your account has been blocked' 
            });
        }
        
        req.user = {
            id: decoded.userId,
            email: decoded.email
        };
        
        next();
    } catch (error) {
        return res.status(401).json({ 
            message: 'Invalid or expired token' 
        });
    }
}

module.exports = authMiddleware;
