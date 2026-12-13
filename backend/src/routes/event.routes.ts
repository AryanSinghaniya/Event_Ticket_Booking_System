import { Router } from 'express';
import { bookEvent } from '../controllers/booking.controller';
import {
  addSeats,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { validateBody, validateObjectId, validateQuery } from '../middleware/validate';
import { bookEventSchema } from '../validators/booking.validator';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from '../validators/event.validator';

const eventRouter = Router();

eventRouter.get('/', authenticate, listEvents);
eventRouter.get(
  '/search',
  authenticate,
  validateQuery(searchEventsQuerySchema),
  searchEvents
);

eventRouter.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(createEventSchema),
  createEvent
);

eventRouter.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateObjectId('id'),
  validateBody(updateEventSchema),
  updateEvent
);

eventRouter.delete(
  '/:id',
  authenticate,
  requireAdmin,
  validateObjectId('id'),
  deleteEvent
);

eventRouter.post(
  '/:id/add-seats',
  authenticate,
  requireAdmin,
  validateObjectId('id'),
  validateBody(addSeatsSchema),
  addSeats
);

eventRouter.post(
  '/:id/book',
  authenticate,
  validateObjectId('id'),
  validateBody(bookEventSchema),
  bookEvent
);

export default eventRouter;
