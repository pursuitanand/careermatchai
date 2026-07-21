export type AuthProvider = "local" | "google" | "github";

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string | null;
  provider: AuthProvider;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;
