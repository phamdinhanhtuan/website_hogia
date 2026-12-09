import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('login') login(@Body() body: { username: string; password: string }) {
    return this.auth.login(body.username, body.password);
  }
  @UseGuards(JwtAuthGuard)
  @Get('me') me(@CurrentUser() user: AuthUser) { return user; }
}
