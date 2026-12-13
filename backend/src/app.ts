import express, { Request, Response } from 'express';
import cors from 'cors';

export const app = express();

app.use(cors());
app.use(express.json());

// Basic liveness probe used by tests and deployment checks
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

export default app;
