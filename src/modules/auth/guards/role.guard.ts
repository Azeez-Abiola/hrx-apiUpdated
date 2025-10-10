import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

import { Roles } from '../decorators/role.decorator';
import { User } from '../../../core/schemas/user.schema';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get(Roles, context.getHandler());

    if (!roles || roles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as User;

    return this.matchRoles(roles, [user.role]);
  }

  matchRoles(baseRoles: string[], comparatorRoles: string[]) {
    return baseRoles.every((role) => comparatorRoles.includes(role));
  }
}
