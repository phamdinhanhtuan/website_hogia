import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ErrorCode } from '../../common/constants/error-codes';
import { Role } from '../../common/constants/roles';
import { requestContext } from '../../common/context/request-context';
import { SessionStatus } from '../../common/enums';
import { AppException } from '../../common/utils/app.exception';
import { UsersService } from '../users/users.service';
import { WorkSession } from './entities/work-session.entity';
import { PasswordService } from './password.service';

export interface JwtPayload {
  sub: string;
  username: string;
  roles: Role[];
  sid: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwords: PasswordService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(WorkSession) private readonly sessions: Repository<WorkSession>,
  ) {}

  get idleTimeoutMs(): number {
    return this.config.get<number>('app.sessionIdleTimeoutMinutes', 15) * 60_000;
  }

  /**
   * Đăng nhập. BR-AUTH-02: đóng mọi phiên ACTIVE cũ của user rồi tạo phiên mới — trong 1 transaction.
   */
  async login(username: string, password: string) {
    const user = await this.users.findByUsernameWithPassword(username);
    const ok = user?.isActive && (await this.passwords.verify(password, user.passwordHash));
    if (!user || !ok) {
      // Thông báo chung để không lộ tài khoản tồn tại hay không
      throw new AppException(ErrorCode.UNAUTHORIZED, 'Sai tên đăng nhập hoặc mật khẩu');
    }

    const ctx = requestContext.get();
    const session = await this.dataSource.transaction(async (m) => {
      await m.update(
        WorkSession,
        { userId: user.id, status: SessionStatus.ACTIVE },
        { status: SessionStatus.REPLACED, closedAt: new Date() },
      );
      return m.save(
        m.create(WorkSession, {
          userId: user.id,
          status: SessionStatus.ACTIVE,
          ip: ctx?.ip ?? null,
          device: ctx?.device?.slice(0, 255) ?? null,
          lastActivityAt: new Date(),
        }),
      );
    });

    const payload: JwtPayload = { sub: user.id, username: user.username, roles: user.roles, sid: session.id };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: { id: user.id, username: user.username, fullName: user.fullName, roles: user.roles },
      idleTimeoutSeconds: this.idleTimeoutMs / 1000,
    };
  }

  async logout(sessionId: string): Promise<void> {
    await this.sessions.update(
      { id: sessionId, status: SessionStatus.ACTIVE },
      { status: SessionStatus.CLOSED, closedAt: new Date() },
    );
  }

  /**
   * Kiểm tra phiên cho mỗi request (BR-AUTH-02/03) và gia hạn hoạt động.
   * Ném SESSION_REPLACED / SESSION_EXPIRED nếu phiên không còn hợp lệ.
   */
  async touchSession(sessionId: string): Promise<void> {
    const s = await this.sessions.findOne({ where: { id: sessionId } });
    if (!s) throw new AppException(ErrorCode.UNAUTHORIZED, 'Phiên không tồn tại');
    if (s.status === SessionStatus.REPLACED) {
      throw new AppException(ErrorCode.SESSION_REPLACED, 'Tài khoản đã đăng nhập ở thiết bị khác');
    }
    if (s.status !== SessionStatus.ACTIVE) {
      throw new AppException(ErrorCode.SESSION_EXPIRED, 'Phiên làm việc đã kết thúc');
    }
    const now = Date.now();
    if (now - s.lastActivityAt.getTime() > this.idleTimeoutMs) {
      await this.sessions.update(s.id, { status: SessionStatus.TIMEOUT, closedAt: new Date() });
      throw new AppException(ErrorCode.SESSION_EXPIRED, 'Phiên đã bị khóa do không thao tác quá 15 phút');
    }
    await this.sessions.update(s.id, { lastActivityAt: new Date(now) });
  }
}
