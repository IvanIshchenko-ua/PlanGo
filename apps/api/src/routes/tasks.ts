import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthenticatedRequest } from '../types';

const router = Router();

const createTaskSchema = z.object({
  title: z.string().min(1),
  dueDate: z.string().datetime().optional(),
  assigneeId: z.string().uuid().optional()
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  status: z.enum(['pending', 'in_progress', 'done']).optional(),
  dueDate: z.string().datetime().optional(),
  assigneeId: z.string().uuid().optional()
});

// Create task for event
router.post('/events/:eventId/tasks', async (req: AuthenticatedRequest, res) => {
  const { eventId } = req.params;
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.format() });
  }
  const userId = req.user!.userId;
  const event = await prisma.event.findFirst({ where: { id: eventId, ownerId: userId } });
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const data = parsed.data;
  const task = await prisma.task.create({
    data: {
      title: data.title,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      eventId,
      assigneeId: data.assigneeId ?? null
    }
  });
  res.status(201).json(task);
});

router.patch('/tasks/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.format() });
  }
  const userId = req.user!.userId;
  const existing = await prisma.task.findFirst({
    where: { id },
    include: { event: true }
  });
  if (!existing || existing.event.ownerId !== userId) {
    return res.status(404).json({ message: 'Not found' });
  }

  const data = parsed.data;
  const updated = await prisma.task.update({
    where: { id },
    data: {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined
    }
  });
  res.json(updated);
});

router.delete('/tasks/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const userId = req.user!.userId;
  const existing = await prisma.task.findFirst({
    where: { id },
    include: { event: true }
  });
  if (!existing || existing.event.ownerId !== userId) {
    return res.status(404).json({ message: 'Not found' });
  }
  await prisma.task.delete({ where: { id } });
  res.status(204).send();
});

export default router;
