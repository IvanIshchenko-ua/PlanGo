import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';
import authRouter from './routes/auth';
import eventsRouter from './routes/events';
import tasksRouter from './routes/tasks';
import budgetsRouter from './routes/budgets';
import usersRouter from './routes/users';
import aiRouter from './routes/ai';
import { authMiddleware } from './middleware/auth';

dotenv.config();

const app = express();
const port = process.env.API_PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Public routes
app.use('/auth', authRouter);

// Protected routes
app.use(authMiddleware);
app.use('/users', usersRouter);
app.use('/events', eventsRouter);
app.use('/ai', aiRouter);
app.use(tasksRouter);
app.use(budgetsRouter);

// Fallback
app.use((req, res) => res.status(404).json({ message: 'Not found' }));

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
