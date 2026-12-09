import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../database/prisma.service';

/**
 * Demo-safe boundary: password verification is intentionally not faked.
 * Add Argon2id/bcrypt verification and persistent single-session rotation before use.
 */
@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}
  async login(username: string, password: string) {
    if (!username || !password) throw new UnauthorizedException('Invalid credentials');
    const user = await this.prisma.user.findUnique({ where: { username }, include: { roles: true } });
    // Never accept plaintext passwords. Configure a password-hash verifier before enabling login.
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');
    throw new UnauthorizedException('Password verifier is not configured. Add Argon2id verification before enabling login.');
  }
}
