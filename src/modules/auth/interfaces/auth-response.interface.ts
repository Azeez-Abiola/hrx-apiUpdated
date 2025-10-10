import { User } from 'src/core/schemas/user.schema';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: Partial<User>;
}
