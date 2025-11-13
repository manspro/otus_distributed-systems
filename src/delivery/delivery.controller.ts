import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { DeliveryService } from './delivery.service';

@Controller('delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Post('reserve')
  reserve(@Body() body: { orderId: string; timeSlot: string }) {
    return this.deliveryService.reserve(body.orderId, body.timeSlot);
  }

  @Post('cancel')
  cancel(@Body() body: { reservationId: string }) {
    return this.deliveryService.cancel(body.reservationId);
  }

  @Get('status/:reservationId')
  getStatus(@Param('reservationId') reservationId: string) {
    return this.deliveryService.getStatus(reservationId);
  }

  @Get('slots')
  getAvailableSlots() {
    return this.deliveryService.getAvailableSlots();
  }
}
