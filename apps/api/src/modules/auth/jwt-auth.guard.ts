import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { ErrorCode } from '../../common/constants/error-codes';
import { requestContext } from '../../common/context/request-context';
import { AuthUser, IS_API_KEY_KEY, IS_PUBLIC_KEY } from '../../common/decorators';
import { AppException } from '../../common/utils/app.exception';
import { AuthService, JwtPayload } from './auth.service';

/**
 * Guard toàn cục: mọi endpoint đều cần JWT + phiên ACTIVE, trừ @Public() và @ApiKeyAuth()
 * (Public API chỉ đọc có guard riêng — ADR-09).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;
    if (this.reflector.getAllAndOverride<boolean>(IS_API_KEY_KEY, targets)) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) throw new AppException(ErrorCode.UNAUTHORIZED, 'Thiếu access token');

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new AppException(ErrorCode.SESSION_EXPIRED, 'Access token không hợp lệ hoặc đã hết hạn');
    }

    await this.auth.touchSession(payload.sid);

    req.user = { id: payload.sub, username: payload.username, roles: payload.roles, sessionId: payload.sid };
    requestContext.set({ userId: payload.sub, sessionId: payload.sid });
    return true;
  }
}
