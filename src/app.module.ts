import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OrderModule } from './order/order.module';
import { PaymentModule } from './payment/payment.module';
import { WarehouseModule } from './warehouse/warehouse.module';
import { DeliveryModule } from './delivery/delivery.module';

@Module({
  imports: [OrderModule, PaymentModule, WarehouseModule, DeliveryModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
