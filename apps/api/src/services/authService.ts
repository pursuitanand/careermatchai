import bcrypt from "bcryptjs";
import type { PublicUser, RegisterInput, LoginInput, User } from "@careermatchai/shared";
import { v4 as uuid } from "uuid";
import { userRepository } from "../repositories/index.js";
import { signAuthToken } from "../lib/jwt.js";

export class AuthError extends Error {}

function toPublicUser(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function register(input: RegisterInput): Promise<{ token: string; user: PublicUser }> {
  const existing = await userRepository.list({ email: input.email } as never);
  if (existing.length > 0) {
    throw new AuthError("An account with this email already exists");
  }

  const now = new Date().toISOString();
  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await userRepository.create({
    id: uuid(),
    email: input.email,
    name: input.name,
    passwordHash,
    provider: "local",
    createdAt: now,
    updatedAt: now,
  });

  return { token: signAuthToken({ userId: user.id }), user: toPublicUser(user) };
}

export async function login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
  const [user] = await userRepository.list({ email: input.email } as never);
  if (!user || !user.passwordHash) {
    throw new AuthError("Invalid email or password");
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AuthError("Invalid email or password");
  }

  return { token: signAuthToken({ userId: user.id }), user: toPublicUser(user) };
}

export async function getPublicUserById(userId: string): Promise<PublicUser | null> {
  const user = await userRepository.findById(userId);
  return user ? toPublicUser(user) : null;
}
