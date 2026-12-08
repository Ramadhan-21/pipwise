import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { IsEmail, MinLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

export class CredentialsDto {
  @IsEmail() email: string;
  @MinLength(6) password: string;
}

@Injectable()
export class AuthService {
  constructor(private db: PrismaService, private jwt: JwtService) {}

  private session(user: { id: number; email: string; role: string; balance: number }) {
    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return { token, role: user.role, balance: user.balance };
  }

  async register(dto: CredentialsDto) {
    const exists = await this.db.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already registered');
    const user = await this.db.user.create({
      data: { email: dto.email, password: await bcrypt.hash(dto.password, 10) },
    });
    return this.session(user);
  }

  async login(dto: CredentialsDto) {
    const user = await this.db.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.session(user);
  }

  async me(userId: number) {
    const u = await this.db.user.findUnique({ where: { id: userId } });
    return { email: u.email, role: u.role, balance: u.balance };
  }
}