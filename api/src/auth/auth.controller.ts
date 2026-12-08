import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService, CredentialsDto } from './auth.service';
import { JwtAuthGuard } from './guards';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register') register(@Body() dto: CredentialsDto) { return this.auth.register(dto); }
  @Post('login') login(@Body() dto: CredentialsDto) { return this.auth.login(dto); }

  @UseGuards(JwtAuthGuard)
  @Get('me') me(@Req() req: any) { return this.auth.me(req.user.id); }
}