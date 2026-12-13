import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string('Name is required').trim().min(1, 'Name is required'),
  email: z
    .string('Email is required')
    .trim()
    .email('Invalid email address')
    .toLowerCase(),
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z
    .string('Email is required')
    .trim()
    .email('Invalid email address')
    .toLowerCase(),
  password: z.string('Password is required').min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;
