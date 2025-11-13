import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { WarehouseService } from './warehouse.service';

@Controller('warehouse')
export class WarehouseController {
  constructor(private readonly warehouseService: WarehouseService) {}

  @Post('reserve')
  reserve(@Body() body: { orderId: string; itemId: string; quantity: number }) {
    return this.warehouseService.reserve(body.orderId, body.itemId, body.quantity);
  }

  @Post('cancel')
  cancel(@Body() body: { reservationId: string }) {
    return this.warehouseService.cancel(body.reservationId);
  }

  @Get('status/:reservationId')
  getStatus(@Param('reservationId') reservationId: string) {
    return this.warehouseService.getStatus(reservationId);
  }
}
