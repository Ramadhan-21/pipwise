import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Price engine: each pair does a small random walk around its base price every 2 seconds.
@Injectable()
export class MarketService implements OnModuleInit, OnModuleDestroy {
  private prices = new Map<string, number>();
  private vol = new Map<string, number>();
  private timer: NodeJS.Timeout;

  constructor(private db: PrismaService) {}

  async onModuleInit() {
    await this.reload();
    this.timer = setInterval(() => this.tick(), 2000);
  }
  onModuleDestroy() { clearInterval(this.timer); }

  async reload() {
    for (const p of await this.db.pair.findMany()) {
      if (!this.prices.has(p.symbol)) this.prices.set(p.symbol, p.basePrice);
      this.vol.set(p.symbol, p.volatility);
    }
  }
  private tick() {
    for (const [s, v] of this.prices) {
      const move = (Math.random() - 0.5) * 2 * (this.vol.get(s) ?? 0.0004);
      this.prices.set(s, +(v * (1 + move)).toFixed(5));
    }
  }
  price(symbol: string) { return this.prices.get(symbol); }
  all() { return [...this.prices].map(([symbol, price]) => ({ symbol, price })); }
}