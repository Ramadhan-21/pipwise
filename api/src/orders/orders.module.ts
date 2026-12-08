import { Body, Controller, Get, Module, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards';
import { MarketModule } from '../market/market.module';
import { OpenOrderDto, OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Post() open(@Req() req: any, @Body() dto: OpenOrderDto) { return this.orders.open(req.user.id, dto); }
  @Post(':id/close') close(@Req() req: any, @Param('id', ParseIntPipe) id: number) { return this.orders.close(req.user.id, id); }
  @Get() list(@Req() req: any) { return this.orders.list(req.user.id); }
  @Get('coach/report') coach(@Req() req: any) { return this.orders.coach(req.user.id); }
}

@Module({ imports: [MarketModule], controllers: [OrdersController], providers: [OrdersService] })
export class OrdersModule {}