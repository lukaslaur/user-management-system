const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// Important: Apply auth middleware to all user routes
router.use(authMiddleware);

// Get all users (sorted by last login time)
router.get('/', async (req, res) => {
    try {
        // Note: Data is sorted by last_login_time (NULL values last)
        const [users] = await db.execute(`
            SELECT id, name, email, 
                   last_login_time, 
                   registration_time,
                   status
            FROM users 
            ORDER BY 
                CASE WHEN last_login_time IS NULL THEN 1 ELSE 0 END,
                last_login_time DESC
        `);
        
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ 
            message: 'Failed to fetch users' 
        });
    }
});

// Block users
router.post('/block', async (req, res) => {
    try {
        const { userIds } = req.body;
        
        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ 
                message: 'No users selected' 
            });
        }
        
        // Important: Convert array to comma-separated string for SQL
        const placeholders = userIds.map(() => '?').join(',');
        
        await db.execute(
            `UPDATE users SET status = 'blocked' WHERE id IN (${placeholders})`,
            userIds
        );
        
        res.json({ 
            message: `Blocked ${userIds.length} user(s) successfully` 
        });
    } catch (error) {
        console.error('Block users error:', error);
        res.status(500).json({ 
            message: 'Failed to block users' 
        });
    }
});

// Unblock users
router.post('/unblock', async (req, res) => {
    try {
        const { userIds } = req.body;
        
        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ 
                message: 'No users selected' 
            });
        }
        
        const placeholders = userIds.map(() => '?').join(',');
        
        await db.execute(
            `UPDATE users SET status = 'active' WHERE id IN (${placeholders})`,
            userIds
        );
        
        res.json({ 
            message: `Unblocked ${userIds.length} user(s) successfully` 
        });
    } catch (error) {
        console.error('Unblock users error:', error);
        res.status(500).json({ 
            message: 'Failed to unblock users' 
        });
    }
});

// Delete users
router.post('/delete', async (req, res) => {
    try {
        const { userIds } = req.body;
        
        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ 
                message: 'No users selected' 
            });
        }
        
        const placeholders = userIds.map(() => '?').join(',');
        
        // Nota bene: Users are deleted, not marked as deleted
        await db.execute(
            `DELETE FROM users WHERE id IN (${placeholders})`,
            userIds
        );
        
        res.json({ 
            message: `Deleted ${userIds.length} user(s) successfully` 
        });
    } catch (error) {
        console.error('Delete users error:', error);
        res.status(500).json({ 
            message: 'Failed to delete users' 
        });
    }
});

// Delete unverified users
router.post('/delete-unverified', async (req, res) => {
    try {
        // Delete users with status 'unverified'
        const [result] = await db.execute(
            `DELETE FROM users WHERE status = 'unverified'`
        );
        
        res.json({ 
            message: `Deleted ${result.affectedRows} unverified user(s)` 
        });
    } catch (error) {
        console.error('Delete unverified error:', error);
        res.status(500).json({ 
            message: 'Failed to delete unverified users' 
        });
    }
});

module.exports = router;
