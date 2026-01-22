import { Router } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../types';
import { generateTripPlan } from '../lib/ai';
import { prisma } from '../lib/prisma';

const router = Router();

const planRequestSchema = z.object({
  destination: z.string().min(1),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  budget: z.number().positive().optional(),
  interests: z.array(z.string()).optional(),
  eventId: z.string().uuid().optional()
});

router.post('/generate-plan', async (req: AuthenticatedRequest, res) => {
  const parsed = planRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.format() });
  }

  const data = parsed.data;

  try {
    const plan = await generateTripPlan({
      destination: data.destination,
      startDate: data.startDate,
      endDate: data.endDate,
      budget: data.budget,
      interests: data.interests
    });

    res.json(plan);
  } catch (err: any) {
    console.error('AI plan generation failed:', err);
    res.status(500).json({ message: err.message || 'Failed to generate plan' });
  }
});

router.post('/apply-plan', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    eventId: z.string().uuid(),
    plan: z.any()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload' });
  }

  const { eventId, plan } = parsed.data;
  const userId = req.user!.userId;

  try {
    const event = await prisma.event.findFirst({
      where: { id: eventId, ownerId: userId }
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Create tasks from plan
    const tasks = [];
    for (const day of plan.days) {
      for (const place of day.places) {
        tasks.push({
          title: `${place.name} (${place.duration})`,
          eventId,
          assigneeId: userId,
          status: 'pending',
          dueDate: new Date(day.date)
        });
      }
    }

    await prisma.task.createMany({ data: tasks });

    // Set budget if provided
    if (plan.totalBudget) {
      await prisma.budget.upsert({
        where: { eventId },
        create: {
          eventId,
          planned: plan.totalBudget,
          currency: 'USD'
        },
        update: {
          planned: plan.totalBudget
        }
      });
    }

    res.json({ message: 'Plan applied successfully', tasksCreated: tasks.length });
  } catch (err: any) {
    console.error('Failed to apply plan:', err);
    res.status(500).json({ message: 'Failed to apply plan' });
  }
});

export default router;
