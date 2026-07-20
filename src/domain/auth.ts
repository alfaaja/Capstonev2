import type { UserRole } from './account';

export type AuthSession = {
  userId: string;
  role: UserRole;
  accessToken?: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  phone?: string;
};
