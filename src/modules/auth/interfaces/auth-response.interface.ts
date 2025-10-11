import { User } from '../../user/schemas/user.schema';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: Partial<User>;
}
