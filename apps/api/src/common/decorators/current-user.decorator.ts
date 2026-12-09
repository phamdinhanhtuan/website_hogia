import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export interface AuthUser { sub: string; username: string; roles: string[]; sessionId?: string }
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser | undefined => {
  return ctx.switchToHttp().getRequest().user as AuthUser | undefined;
});
