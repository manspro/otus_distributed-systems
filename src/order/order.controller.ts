import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { OrderService } from './order.service';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  createOrder(
    @Body()
    body: {
      itemId: string;
      quantity: number;
      amount: number;
      timeSlot: string;
    },
  ) {
    return this.orderService.createOrder(body);
  }

  @Get(':orderId')
  getOrder(@Param('orderId') orderId: string) {
    return this.orderService.getOrder(orderId);
  }

  @Get()
  getAllOrders() {
    return this.orderService.getAllOrders();
  }
}
