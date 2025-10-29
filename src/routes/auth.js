import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import { User } from '../models/index.js';
import { generateAccessToken, generateRefreshToken } from '../utils/token.js';
import { verifyAccessToken } from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

// Rate limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(authLimiter);

// Helpers
const signToken = (user) => {
  return generateAccessToken(user);
};

// PUBLIC REGISTER - only creates viewer users (no role elevation)
router.post(
  '/register',
  body('name').isLength({ min: 2 }).trim(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    try {
      const { name, email, password } = req.body;
      const existing = await User.findOne({ where: { email } });
      if (existing) return res.status(409).json({ error: 'Email already registered' });

      const hashed = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, password: hashed, role: 'viewer' });

      // create refresh token
      const refreshToken = generateRefreshToken(user);
      user.refresh_token = refreshToken;
      await user.save();

      const accessToken = generateAccessToken(user);

      return res.status(201).json({
        token: accessToken,
        refreshToken,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// ADMIN CREATE USER (protected) - allows assigning roles and school_id
router.post(
  '/create',
  verifyAccessToken,
  checkRole(['super_admin', 'school_admin']),
  body('name').isLength({ min: 2 }).trim(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').optional().isIn(['super_admin','school_admin','staff','viewer']),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
    try {
      const { name, email, password, role, school_id } = req.body;
      const existing = await User.findOne({ where: { email } });
      if (existing) return res.status(409).json({ error: 'Email already registered' });
      const hashed = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, password: hashed, role: role || 'viewer', school_id: school_id || null });

      // set refresh token for created user if needed (optional)
      const refreshToken = generateRefreshToken(user);
      user.refresh_token = refreshToken;
      await user.save();

      res.status(201).json({ user: { id: user.id, email: user.email, role: user.role }});
    } catch (err) {
      console.error('Create user error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// LOGIN
router.post(
  '/login',
  body('email').isEmail().normalizeEmail(),
  body('password').exists(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    try {
      const { email, password } = req.body;
      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(400).json({ error: 'Invalid credentials' });
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ error: 'Invalid credentials' });

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      user.refresh_token = refreshToken;
      await user.save();

      return res.json({ token: accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role }});
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// REFRESH
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });
  try {
    const user = await User.findOne({ where: { refresh_token: refreshToken } });
    if (!user) return res.status(401).json({ error: 'Invalid refresh token' });

    // Optionally verify token signature
    try {
      jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET || 'refresh_secret');
    } catch (err) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user);
    return res.json({ token: accessToken });
  } catch (err) {
    console.error('Refresh error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// LOGOUT (invalidate refresh token)
router.post('/logout', verifyAccessToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.refresh_token = null;
    await user.save();
    res.json({ message: 'Logged out' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
