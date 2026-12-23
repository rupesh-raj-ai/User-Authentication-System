const express = require('express');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/me - the logged in user's own profile (protected)
router.get('/me', protect, (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
});

// GET /api/users - admin only (role based authorization).
// The password field is selected only here, and only a short prefix of the
// bcrypt hash is returned, so the demo can show that passwords are hashed
// without handing out a full hash.
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const users = await User.find().select('+password').sort({ createdAt: -1 }).limit(50);
    res.json({
      count: users.length,
      users: users.map((u) => ({
        ...u.toPublicJSON(),
        passwordHash: u.password ? `${u.password.slice(0, 24)}...` : null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
