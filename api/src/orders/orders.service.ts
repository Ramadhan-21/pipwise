import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { MarketService } from '../market/market.service';
import { PrismaService } from '../prisma/prisma.service';
import { calcPnl, coachTrade, requiredMargin } from './trading.util';

export class OpenOrderDto {
  @IsString() symbol: string;
  @IsIn(['BUY', 'SELL']) side: 'BUY' | 'SELL';
  @IsNumber() @Min(0.01) @Max(50) lots: number;
  @IsInt() @Min(1) @Max(500) leverage: number;
  @IsOptional() @IsNumber() stopLoss?: number;
}

@Injectable()
export class OrdersService {
  constructor(private db: PrismaService, private market: MarketService) {}

  async open(userId: number, dto: OpenOrderDto) {
    const pair = await this.db.pair.findUnique({ where: { symbol: dto.symbol } });
    if (!pair) throw new NotFoundException('Unknown currency pair');
    const price = this.market.price(dto.symbol);
    const user = await this.db.user.findUnique({ where: { id: userId } });
    const open = await this.db.order.findMany({ where: { userId, status: 'OPEN' } });
    const used = open.reduce((sum, o) => sum + requiredMargin(o.entryPrice, o.lots, o.leverage), 0);
    const need = requiredMargin(price, dto.lots, dto.leverage);
    const free = user.balance - used;
    if (need > free) {
      throw new BadRequestException(`Insufficient margin: this trade needs ${need}, you have ${free.toFixed(2)} free`);
    }
    return this.db.order.create({
      data: { userId, pairId: pair.id, side: dto.side, lots: dto.lots, leverage: dto.leverage, entryPrice: price, stopLoss: dto.stopLoss },
    });
  }

  async close(userId: number, id: number) {
    const order = await this.db.order.findFirst({ where: { id, userId, status: 'OPEN' }, include: { pair: true } });
    if (!order) throw new NotFoundException('Open order not found');
    const exit = this.market.price(order.pair.symbol);
    const pnl = calcPnl(order.side, order.entryPrice, exit, order.lots);
    const [closed] = await this.db.$transaction([
      this.db.order.update({ where: { id }, data: { status: 'CLOSED', exitPrice: exit, pnl, closedAt: new Date() } }),
      this.db.user.update({ where: { id: userId }, data: { balance: { increment: pnl } } }),
    ]);
    return closed;
  }

  list(userId: number) {
    return this.db.order.findMany({ where: { userId }, include: { pair: true }, orderBy: { openedAt: 'desc' } });
  }

  async coach(userId: number) {
    const closed = await this.db.order.findMany({
      where: { userId, status: 'CLOSED' }, include: { pair: true }, orderBy: { openedAt: 'asc' },
    });
    let lastLossAt: Date | null = null;
    const reviews = closed.map((o) => {
      const mins = lastLossAt ? (o.openedAt.getTime() - lastLossAt.getTime()) / 60000 : undefined;
      if (o.pnl < 0) lastLossAt = o.closedAt;
      const r = coachTrade({ stopLoss: o.stopLoss ?? undefined, leverage: o.leverage, lots: o.lots }, mins);
      return { orderId: o.id, symbol: o.pair.symbol, pnl: o.pnl, ...r };
    });
    const riskScore = reviews.length ? Math.round(reviews.reduce((s, r) => s + r.score, 0) / reviews.length) : 100;
    return { riskScore, reviews: reviews.reverse() };
  }
}