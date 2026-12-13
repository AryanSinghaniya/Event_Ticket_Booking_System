import { ConflictError, UnauthorizedError } from '../errors/AppError';
import { UserRole } from '../models/User';
import { UserDocument, userRepository } from '../repositories/user.repository';
import { signToken } from '../utils/jwt';
import { hashPassword, verifyPassword } from '../utils/password';
import { LoginInput, RegisterInput } from '../validators/auth.validator';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginResult {
  token: string;
  user: PublicUser;
}

const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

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

  async login(input: LoginInput): Promise<LoginResult> {
    const email = input.email.toLowerCase();
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE, 'INVALID_CREDENTIALS');
    }

    const isPasswordValid = await verifyPassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE, 'INVALID_CREDENTIALS');
    }

    const token = signToken({
      sub: user._id.toString(),
      role: user.role,
    });

    return {
      token,
      user: toPublicUser(user),
    };
  },
};
