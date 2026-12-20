export interface TestUser {
  readonly email: string;
  readonly password: string;
}

export interface GeneratedTestUser extends TestUser {
  readonly username: string;
}