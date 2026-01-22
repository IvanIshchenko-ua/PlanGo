import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthenticatedRequest } from '../types';

const router = Router();

const budgetSchema = z.object({
  planned: z.number().positive(),
  currency: z.string().min(3).max(5).default('USD')
});

const expenseSchema = z.object({
  label: z.string().min(1),
  amount: z.number().positive(),
  category: z.string().optional()
});

router.put('/events/:eventId/budget', async (req: AuthenticatedRequest, res) => {
  const { eventId } = req.params;
  const parsed = budgetSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.format() });
  }
  const userId = req.user!.userId;
  const event = await prisma.event.findFirst({ where: { id: eventId, ownerId: userId } });
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const data = parsed.data;
  const budget = await prisma.budget.upsert({
    where: { eventId },
    update: { planned: data.planned, currency: data.currency },
    create: { planned: data.planned, currency: data.currency, eventId }
  });
  res.json(budget);
});

router.post('/events/:eventId/budget/expenses', async (req: AuthenticatedRequest, res) => {
  const { eventId } = req.params;
  const parsed = expenseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.format() });
  }
  const userId = req.user!.userId;
  const event = await prisma.event.findFirst({ where: { id: eventId, ownerId: userId }, include: { budgets: true } });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (!event.budgets) return res.status(400).json({ message: 'Budget not set for event' });

  const expense = await prisma.expense.create({
    data: {
      label: parsed.data.label,
      amount: parsed.data.amount,
      category: parsed.data.category,
      eventId,
      userId,
      budgetId: event.budgets.id
    }
  });
  res.status(201).json(expense);
});

export default router;
