import { Router } from 'express';
import { createEvent } from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { validateBody } from '../middleware/validate';
import { createEventSchema } from '../validators/event.validator';

const eventRouter = Router();

eventRouter.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(createEventSchema),
  createEvent
);

export default eventRouter;
