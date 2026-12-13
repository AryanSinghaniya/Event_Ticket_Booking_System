import { ConflictError } from '../errors/AppError';
import { UserRole } from '../models/User';
import { UserDocument, userRepository } from '../repositories/user.repository';
import { hashPassword } from '../utils/password';
import { RegisterInput } from '../validators/auth.validator';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

function toPublicUser(user: UserDocument): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export const authService = {
  async register(input: RegisterInput): Promise<PublicUser> {
    const email = input.email.toLowerCase();

    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError('Email is already registered', 'EMAIL_ALREADY_EXISTS');
    }

    const passwordHash = await hashPassword(input.password);

    // Public registration always creates a standard user regardless of request payload
    const created = await userRepository.create({
      name: input.name,
      email,
      passwordHash,
      role: 'user',
    });

    return toPublicUser(created);
  },
};
