import { HydratedDocument } from 'mongoose';
import { IUser, User, UserRole } from '../models/User';

export interface CreateUserRecord {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export type UserDocument = HydratedDocument<IUser>;

export const userRepository = {
  async findByEmail(email: string): Promise<UserDocument | null> {
    return User.findOne({ email: email.toLowerCase() });
  },

  async create(data: CreateUserRecord): Promise<UserDocument> {
    return User.create(data);
  },
};
