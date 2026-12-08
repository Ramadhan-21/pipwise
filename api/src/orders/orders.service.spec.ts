import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MarketService } from '../market/market.service';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersService } from './orders.service';

describe('OrdersService margin check', () => {
  let service: OrdersService;
  const prisma: any = {
    pair: { findUnique: jest.fn().mockResolvedValue({ id: 1, symbol: 'EUR/USD' }) },
    user: { findUnique: jest.fn().mockResolvedValue({ id: 1, balance: 1000 }) },
    order: { findMany: jest.fn().mockResolvedValue([]), create: jest.fn().mockResolvedValue({ id: 9 }) },
  };

  beforeEach(async () => {
    const mod = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: prisma },
        { provide: MarketService, useValue: { price: () => 1.1 } },
      ],
    }).compile();
    service = mod.get(OrdersService);
  });

  it('rejects a trade the account cannot afford', async () => {
    await expect(service.open(1, { symbol: 'EUR/USD', side: 'BUY', lots: 10, leverage: 10 })).rejects.toThrow(BadRequestException);
  });
  it('accepts an affordable trade', async () => {
    await expect(service.open(1, { symbol: 'EUR/USD', side: 'BUY', lots: 0.1, leverage: 50 })).resolves.toEqual({ id: 9 });
  });
  it('counts margin already used by open trades', async () => {
    prisma.order.findMany.mockResolvedValueOnce([{ entryPrice: 1.1, lots: 1, leverage: 100 }]);
    await expect(service.open(1, { symbol: 'EUR/USD', side: 'BUY', lots: 0.5, leverage: 50 })).rejects.toThrow(BadRequestException);
  });
});