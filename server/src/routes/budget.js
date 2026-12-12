import express from 'express';
import { Transaction } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

router.use(authenticate);

const toNumber = (value) => Number(value) || 0;

function serialize(transaction) {
  return {
    ...transaction.get({ plain: true }),
    amount: toNumber(transaction.amount)
  };
}

// Totals are derived from the transactions table: one single source of truth.
function summarize(transactions) {
  const sums = { income: 0, expenses: 0, savings: 0 };
  transactions.forEach((transaction) => {
    const key =
      transaction.type === 'income'
        ? 'income'
        : transaction.type === 'expense'
          ? 'expenses'
          : 'savings';
    sums[key] += toNumber(transaction.amount);
  });
  return {
    ...sums,
    balance: toNumber(sums.income - sums.expenses - sums.savings),
    transactions
  };
}

async function addTransaction(req, res, type) {
  const amount = Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Enter a positive amount.' });
  }
  if (amount > 9999999999.99) {
    return res.status(400).json({ message: 'Amount is too large.' });
  }

  const category =
    type === 'expense' ? String(req.body?.category || '').trim().slice(0, 100) : null;
  if (type === 'expense' && !category) {
    return res.status(400).json({ message: 'Expense category is required.' });
  }

  const transaction = await Transaction.create({
    userId: req.user.id,
    type,
    amount: amount.toFixed(2),
    category
  });

  return res.status(201).json({ transaction: serialize(transaction) });
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const transactions = await Transaction.findAll({
      where: { userId: req.user.id },
      order: [['id', 'ASC']]
    });
    return res.json(summarize(transactions.map(serialize)));
  })
);

router.post(
  '/income',
  asyncHandler((req, res) => addTransaction(req, res, 'income'))
);
router.post(
  '/expense',
  asyncHandler((req, res) => addTransaction(req, res, 'expense'))
);
router.post(
  '/savings',
  asyncHandler((req, res) => addTransaction(req, res, 'savings'))
);

router.delete(
  '/',
  asyncHandler(async (req, res) => {
    await Transaction.destroy({ where: { userId: req.user.id } });
    return res.json({ message: 'Budget reset.' });
  })
);

export default router;
