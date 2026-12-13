import { User, UserRole } from '../../src/models/User';
import { signToken } from '../../src/utils/jwt';
import { hashPassword } from '../../src/utils/password';

interface CreateTestUserOptions {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}

let userCounter = 0;

async function createUserWithRole(role: UserRole, options: CreateTestUserOptions = {}) {
  userCounter += 1;
  const email = (options.email ?? `${role}-${userCounter}@example.com`).toLowerCase();
  const name = options.name ?? (role === 'admin' ? 'Admin User' : 'Regular User');
  const password = options.password ?? 'password123';

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
  });

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
  });

  return { user, token };
}

export async function createRegularUserAndToken(
  options: Omit<CreateTestUserOptions, 'role'> = {}
) {
  return createUserWithRole('user', options);
}

export async function createAdminUserAndToken(
  options: Omit<CreateTestUserOptions, 'role'> = {}
) {
  return createUserWithRole('admin', options);
}
