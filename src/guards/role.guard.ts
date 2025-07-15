import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRolesEnum } from '@src/user/enum/user.role.enum';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userFromRequest: IUserEntity = request.user;

    if (!userFromRequest || !userFromRequest.role) {
      throw new ForbiddenException({
        key: 'user',
        message: 'User role not found in request.',
      });
    }

    // Get allowed roles from route metadata
    const requiredRoles = this.reflector.getAllAndOverride<UserRolesEnum[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // allow the request
    }

    if (!requiredRoles.includes(userFromRequest.role)) {
      throw new ForbiddenException({
        key: 'role',
        message: 'You are not allowed to access this route.',
      });
    }
    return true;
  }
}

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserRolesEnum[]): MethodDecorator => {
  return SetMetadata(ROLES_KEY, roles);
};
