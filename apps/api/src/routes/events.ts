import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthenticatedRequest } from '../types';

const router = Router();

const eventSchema = z.object({
  title: z.string().min(1),
  type: z.enum(['EVENT', 'TRIP']),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  location: z.string().optional(),
  recurrence: z.string().optional(),
  visibility: z.enum(['PRIVATE', 'SHARED', 'PUBLIC']).optional()
});

router.get('/', async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.userId;
  const events = await prisma.event.findMany({
    where: { ownerId: userId },
    include: {
      budgets: true,
      tasks: true
    },
    orderBy: { startDate: 'asc' }
  });
  res.json(events);
});

router.post('/', async (req: AuthenticatedRequest, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.format() });
  }
  const data = parsed.data;
  const event = await prisma.event.create({
    data: {
      title: data.title,
      type: data.type,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      location: data.location,
      recurrence: data.recurrence,
      visibility: data.visibility ?? 'PRIVATE',
      ownerId: req.user!.userId
    }
  });
  res.status(201).json(event);
});

router.get('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const userId = req.user!.userId;
  const event = await prisma.event.findFirst({
    where: { id, ownerId: userId },
    include: { budgets: true, tasks: true, participants: true, expenses: true }
  });
  if (!event) return res.status(404).json({ message: 'Not found' });
  res.json(event);
});

router.patch('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const parsed = eventSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.format() });
  }
  const userId = req.user!.userId;
  const existing = await prisma.event.findFirst({ where: { id, ownerId: userId } });
  if (!existing) return res.status(404).json({ message: 'Not found' });

  const data = parsed.data;
  const updated = await prisma.event.update({
    where: { id },
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined
    }
  });
  res.json(updated);
});

router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const userId = req.user!.userId;
  const existing = await prisma.event.findFirst({ where: { id, ownerId: userId } });
  if (!existing) return res.status(404).json({ message: 'Not found' });
  await prisma.event.delete({ where: { id } });
  res.status(204).send();
});

export default router;
