import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private db: PrismaService) {}

  @Get()
  async health() {
    const users = await this.db.user.count();
    return { app: 'PipWise API', status: 'ok', users };
  }
}