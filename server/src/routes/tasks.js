import express from 'express';
import { Task } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

// Every task route is private AND scoped to the logged-in user.
router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const tasks = await Task.findAll({
      where: { userId: req.user.id },
      order: [['id', 'ASC']]
    });
    return res.json({ tasks });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const text = String(req.body?.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Task text is required.' });
    if (text.length > 500) {
      return res.status(400).json({ message: 'Task text must be 500 characters or fewer.' });
    }

    const task = await Task.create({ userId: req.user.id, text });
    return res.status(201).json({ task });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    const completed =
      typeof req.body?.completed === 'boolean' ? req.body.completed : !task.completed;
    await task.update({ completed });
    return res.json({ task });
  })
);

router.delete(
  '/',
  asyncHandler(async (req, res) => {
    await Task.destroy({ where: { userId: req.user.id } });
    return res.json({ message: 'Tasks reset.' });
  })
);

export default router;
