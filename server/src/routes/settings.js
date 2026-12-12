import express from 'express';
import { authenticate } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

router.use(authenticate);

const CURRENCIES = ['XOF', 'EUR', 'USD'];
const THEMES = ['Light', 'Dark'];

router.get('/', (req, res) => {
  return res.json({ currency: req.user.currency, theme: req.user.theme });
});

router.put(
  '/',
  asyncHandler(async (req, res) => {
    const { currency, theme } = req.body || {};

    if (currency !== undefined && !CURRENCIES.includes(currency)) {
      return res.status(400).json({ message: 'Choose XOF, EUR or USD.' });
    }
    if (theme !== undefined && !THEMES.includes(theme)) {
      return res.status(400).json({ message: 'Choose Light or Dark mode.' });
    }

    await req.user.update({
      currency: currency ?? req.user.currency,
      theme: theme ?? req.user.theme
    });

    return res.json({ user: req.user });
  })
);

export default router;
