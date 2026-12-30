import { TestUser } from '../types/fixtures';

export const DEFAULT_USER: TestUser = {
  email: process.env.TEST_EMAIL ?? '',
  password: process.env.TEST_PASSWORD ?? '',
};
export const AUTH_USER: TestUser = {
  email: process.env.AUTH_EMAIL ?? '',
  password: process.env.AUTH_PASSWORD ?? '',
};