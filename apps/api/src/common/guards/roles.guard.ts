import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ErrorCode } from '../constants/error-codes';
import { Role } from '../constants/roles';
import { AuthUser, IS_PUBLIC_KEY, ROLES_KEY } from '../decorators';
import { AppException } from '../utils/app.exception';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;

    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, targets);
    if (!required || required.length === 0) return true;

    const user = context.switchToHttp().getRequest<{ user?: AuthUser }>().user;
    // ADMIN luôn qua (quản trị). Bỏ dòng này nếu muốn siết chặt hơn.
    if (user?.roles.includes(Role.ADMIN)) return true;
    if (user && required.some((r) => user.roles.includes(r))) return true;

    throw new AppException(ErrorCode.FORBIDDEN_ROLE, 'Bạn không có quyền thực hiện thao tác này', {
      required,
    });
  }
}
