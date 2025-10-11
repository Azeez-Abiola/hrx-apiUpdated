import { User } from '../../modules/user/schemas/user.schema';

declare global {
  namespace Express {
    interface Request {
      user: User;
    }
  }
}
