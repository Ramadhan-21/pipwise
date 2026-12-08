import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MarketModule } from './market/market.module';
import { OrdersModule } from './orders/orders.module';

@Module({ imports: [PrismaModule, AuthModule, MarketModule, OrdersModule], controllers: [AppController] })
export class AppModule {}