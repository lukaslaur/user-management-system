const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../db');
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({ 
                message: 'All fields are required' 
            });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        
        try {
            const [result] = await db.execute(
                `INSERT INTO users (name, email, password, verification_token, token_expiry, status) 
                 VALUES (?, ?, ?, ?, ?, 'unverified')`,
                [name, email, hashedPassword, verificationToken, tokenExpiry]
            );
            
            sendVerificationEmail(email, verificationToken);
            
            const token = jwt.sign(
                { userId: result.insertId, email },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );
            
            res.status(201).json({
                message: 'Registration successful! Please check your email to verify your account.',
                token,
                user: { id: result.insertId, name, email, status: 'unverified' }
            });
            
        } catch (dbError) {
            if (dbError.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ 
                    message: 'Email already registered' 
                });
            }
            throw dbError;
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            message: 'Registration failed. Please try again.' 
        });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ 
                message: 'Email and password are required' 
            });
        }
        
        const [users] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        
        if (users.length === 0) {
            return res.status(401).json({ 
                message: 'Invalid email or password' 
            });
        }
        
        const user = users[0];
        
        if (user.status === 'blocked') {
            return res.status(403).json({ 
                message: 'Your account has been blocked' 
            });
        }
        
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
            return res.status(401).json({ 
                message: 'Invalid email or password' 
            });
        }
        
        await db.execute(
            'UPDATE users SET last_login_time = NOW() WHERE id = ?',
            [user.id]
        );
        
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                status: user.status,
                lastLoginTime: user.last_login_time
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            message: 'Login failed. Please try again.' 
        });
    }
});

router.get('/verify-email/:token', async (req, res) => {
    try {
        const { token } = req.params;
        
        const [users] = await db.execute(
            'SELECT id, token_expiry, status FROM users WHERE verification_token = ?',
            [token]
        );
        
        if (users.length === 0) {
            return res.status(400).json({ 
                message: 'Invalid verification token' 
            });
        }
        
        const user = users[0];
        
        if (new Date() > user.token_expiry) {
            return res.status(400).json({ 
                message: 'Verification token has expired' 
            });
        }
        
        if (user.status === 'unverified') {
            await db.execute(
                'UPDATE users SET status = "active", verification_token = NULL, token_expiry = NULL WHERE id = ?',
                [user.id]
            );
        }
        
        res.json({ 
            message: 'Email verified successfully!' 
        });
        
    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ 
            message: 'Verification failed' 
        });
    }
});

async function sendVerificationEmail(email, token) {
    try {
        const verificationLink = `${process.env.FRONTEND_URL}/verify-email/${token}`;
        
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Verify Your Email - User Management System',
            html: `
                <h2>Welcome to User Management System</h2>
                <p>Please click the link below to verify your email address:</p>
                <a href="${verificationLink}">${verificationLink}</a>
                <p>This link will expire in 24 hours.</p>
            `
        };
        
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error('Email sending error:', error);
            } else {
                console.log('Verification email sent:', info.response);
            }
        });
        
    } catch (error) {
        console.error('Error preparing email:', error);
    }
}

module.exports = router;
