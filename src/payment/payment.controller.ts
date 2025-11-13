import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('reserve')
  reserve(@Body() body: { orderId: string; amount: number }) {
    return this.paymentService.reserve(body.orderId, body.amount);
  }

  @Post('cancel')
  cancel(@Body() body: { paymentId: string }) {
    return this.paymentService.cancel(body.paymentId);
  }

  @Get('status/:paymentId')
  getStatus(@Param('paymentId') paymentId: string) {
    return this.paymentService.getStatus(paymentId);
  }
}
