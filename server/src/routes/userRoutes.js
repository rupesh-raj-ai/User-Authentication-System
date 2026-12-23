const express = require('express');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/me - the logged in user's own profile (protected)
router.get('/me', protect, (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
});

// GET /api/users - admin only (role based authorization)
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(50);
    res.json({ count: users.length, users: users.map((u) => u.toPublicJSON()) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
