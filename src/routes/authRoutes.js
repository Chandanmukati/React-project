const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register (For setup purposes, usually Open or Admin only, but we'll make it public for project simplicity)
router.post('/register', async (req, res) => {
    try {
        const { username, password, fullName, role, email } = req.body;

        let user = await User.findOne({ username });
        if (user) {
            return res.status(400).json({ error: 'User already exists' });
        }

        user = new User({
            username,
            password,
            fullName,
            role,
            email
        });

        await user.save();
        req.session.user = { id: user._id, role: user.role, name: user.fullName };
        res.status(201).json({ message: 'User registered successfully', user: req.session.user });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Set session
        req.session.user = { id: user._id, role: user.role, name: user.fullName };
        res.json({ message: 'Logged in successfully', role: user.role });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ error: 'Could not log out' });
        res.redirect('/login.html');
    });
});

// Get Current User
router.get('/me', (req, res) => {
    if (req.session.user) {
        res.json(req.session.user);
    } else {
        res.status(401).json({ error: 'Not authenticated' });
    }
});

module.exports = router;
