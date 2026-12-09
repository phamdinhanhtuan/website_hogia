import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

/**
 * Placeholder session guard. Replace the in-memory/session lookup with a persistent
 * session repository and atomic single-session enforcement before production.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (!req.user?.sessionId) throw new UnauthorizedException('Active session required');
    return true;
  }
}
