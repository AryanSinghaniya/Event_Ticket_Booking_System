import express, { Request, Response } from 'express';
import cors from 'cors';
import authRouter from './routes/auth.routes';
import bookingRouter from './routes/booking.routes';
import eventRouter from './routes/event.routes';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

app.use(cors());
app.use(express.json());

// Basic liveness probe used by tests and deployment checks
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/events', eventRouter);
app.use('/api/bookings', bookingRouter);

app.use(errorHandler);

export default app;
