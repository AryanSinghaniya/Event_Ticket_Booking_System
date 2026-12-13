import { Router } from 'express';
import { register } from '../controllers/auth.controller';
import { validateBody } from '../middleware/validate';
import { registerSchema } from '../validators/auth.validator';

const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), register);

export default authRouter;
