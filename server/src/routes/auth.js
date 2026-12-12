import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { authenticate, signToken } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public: create an account. Password is hashed with bcrypt before storage.
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    if (await User.findOne({ where: { email: cleanEmail } })) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash: await bcrypt.hash(String(password), 12)
    });

    return res.status(201).json({ token: signToken(user), user });
  })
);

// Public: log in with a hashed-password check, receive a signed JWT.
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = await User.findOne({ where: { email: cleanEmail } });

    const valid = user && (await bcrypt.compare(String(password || ''), user.passwordHash));
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.json({ token: signToken(user), user });
  })
);

// Stateless JWT: the client deletes its token. This endpoint confirms logout.
router.post('/logout', (_req, res) => res.json({ message: 'Logged out.' }));

// Used by the React app on refresh to restore the session and saved settings.
router.get('/me', authenticate, (req, res) => res.json({ user: req.user }));

export default router;
