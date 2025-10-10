import { User } from '../../../core/schemas/user.schema';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: Partial<User>;
}
