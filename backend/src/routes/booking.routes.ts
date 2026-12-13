import { Router } from 'express';
import { cancelBooking, getMyBookings } from '../controllers/booking.controller';
import { authenticate } from '../middleware/authenticate';
import { validateObjectId } from '../middleware/validate';

const bookingRouter = Router();

bookingRouter.get('/me', authenticate, getMyBookings);
bookingRouter.post('/:id/cancel', authenticate, validateObjectId('id'), cancelBooking);

export default bookingRouter;
