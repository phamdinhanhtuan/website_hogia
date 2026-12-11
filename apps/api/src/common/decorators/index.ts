import { SetMetadata, createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../constants/roles';

export const IS_PUBLIC_KEY = 'isPublic';
/** Endpoint không cần đăng nhập (login, health). Mặc định MỌI endpoint đều yêu cầu JWT. */
export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
/** Giới hạn role được gọi endpoint. Không gắn = mọi user đã đăng nhập. */
export const Roles = (...roles: Role[]): MethodDecorator & ClassDecorator =>
  SetMetadata(ROLES_KEY, roles);

export const IS_API_KEY_KEY = 'isApiKey';
/** Endpoint Public API (chỉ đọc) xác thực bằng X-API-Key thay vì JWT (BR-API-01). */
export const ApiKeyAuth = (): MethodDecorator & ClassDecorator => SetMetadata(IS_API_KEY_KEY, true);

export interface AuthUser {
  id: string;
  username: string;
  roles: Role[];
  sessionId: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    return ctx.switchToHttp().getRequest<{ user: AuthUser }>().user;
  },
);
