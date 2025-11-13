import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { PaymentModule } from '../payment/payment.module';
import { WarehouseModule } from '../warehouse/warehouse.module';
import { DeliveryModule } from '../delivery/delivery.module';
import { PaymentService } from '../payment/payment.service';
import { WarehouseService } from '../warehouse/warehouse.service';
import { DeliveryService } from '../delivery/delivery.service';

@Module({
  imports: [PaymentModule, WarehouseModule, DeliveryModule],
  controllers: [OrderController],
  providers: [OrderService, PaymentService, WarehouseService, DeliveryService],
})
export class OrderModule {}
