import { Controller, Get, Module, Param, ParseIntPipe, Post, Body, UseGuards } from '@nestjs/common';
import { IsNumber, IsString } from 'class-validator';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth/guards';
import { PrismaService } from '../prisma/prisma.service';
import { MarketService } from './market.service';

class PairDto {
  @IsString() symbol: string;
  @IsNumber() basePrice: number;
}

@Controller()
export class MarketController {
  constructor(private market: MarketService, private db: PrismaService) {}

  @Get('market') list() { return this.market.all(); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Post('admin/pairs')
  async addPair(@Body() dto: PairDto) {
    const pair = await this.db.pair.create({ data: dto });
    await this.market.reload();
    return pair;
  }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Post('admin/users/:id/reset-balance')
  reset(@Param('id', ParseIntPipe) id: number) {
    return this.db.user.update({ where: { id }, data: { balance: 10000 } });
  }
}

@Module({ controllers: [MarketController], providers: [MarketService], exports: [MarketService] })
export class MarketModule {}