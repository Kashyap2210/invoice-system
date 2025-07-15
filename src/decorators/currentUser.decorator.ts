import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IUserEntity } from 'invoice-system-common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): IUserEntity => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
