import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PaymentService } from '../payment/payment.service';
import { WarehouseService } from '../warehouse/warehouse.service';
import { DeliveryService } from '../delivery/delivery.service';

export interface CreateOrderDto {
  itemId: string;
  quantity: number;
  amount: number;
  timeSlot: string;
}

export interface Order {
  orderId: string;
  itemId: string;
  quantity: number;
  amount: number;
  timeSlot: string;
  status: 'completed' | 'failed';
  paymentId?: string;
  warehouseReservationId?: string;
  deliveryReservationId?: string;
  error?: string;
}

@Injectable()
export class OrderService {
  private orders = new Map<string, Order>();

  constructor(
    private readonly paymentService: PaymentService,
    private readonly warehouseService: WarehouseService,
    private readonly deliveryService: DeliveryService,
  ) {}

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    const orderId = `order-${Date.now()}-${Math.random()}`;
    
    let paymentId: string | undefined;
    let warehouseReservationId: string | undefined;
    let deliveryReservationId: string | undefined;

    try {
      console.log(`[SAGA] Step 1: Reserving payment for order ${orderId}`);
      const paymentResult = this.paymentService.reserve(orderId, dto.amount);
      paymentId = paymentResult.paymentId;
      console.log(`[SAGA] Payment reserved: ${paymentId}`);

      console.log(`[SAGA] Step 2: Reserving warehouse for order ${orderId}`);
      const warehouseResult = this.warehouseService.reserve(
        orderId,
        dto.itemId,
        dto.quantity,
      );
      warehouseReservationId = warehouseResult.reservationId;
      console.log(`[SAGA] Warehouse reserved: ${warehouseReservationId}`);

      console.log(`[SAGA] Step 3: Reserving delivery for order ${orderId}`);
      const deliveryResult = this.deliveryService.reserve(orderId, dto.timeSlot);
      deliveryReservationId = deliveryResult.reservationId;
      console.log(`[SAGA] Delivery reserved: ${deliveryReservationId}`);

      const order: Order = {
        orderId,
        itemId: dto.itemId,
        quantity: dto.quantity,
        amount: dto.amount,
        timeSlot: dto.timeSlot,
        status: 'completed',
        paymentId,
        warehouseReservationId,
        deliveryReservationId,
      };

      this.orders.set(orderId, order);
      console.log(`[SAGA] Order ${orderId} completed successfully`);
      
      return order;

    } catch (error) {
      console.error(`[SAGA] Error occurred: ${error.message}`);
      console.log(`[SAGA] Starting compensation for order ${orderId}`);

      if (deliveryReservationId) {
        console.log(`[SAGA] Cancelling delivery: ${deliveryReservationId}`);
        this.deliveryService.cancel(deliveryReservationId);
      }

      if (warehouseReservationId) {
        console.log(`[SAGA] Cancelling warehouse: ${warehouseReservationId}`);
        this.warehouseService.cancel(warehouseReservationId);
      }

      if (paymentId) {
        console.log(`[SAGA] Cancelling payment: ${paymentId}`);
        this.paymentService.cancel(paymentId);
      }

      console.log(`[SAGA] Compensation completed for order ${orderId}`);

      const failedOrder: Order = {
        orderId,
        itemId: dto.itemId,
        quantity: dto.quantity,
        amount: dto.amount,
        timeSlot: dto.timeSlot,
        status: 'failed',
        error: error.message,
      };
      this.orders.set(orderId, failedOrder);

      throw new HttpException(
        {
          message: 'Order creation failed',
          orderId,
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  getOrder(orderId: string): Order | null {
    return this.orders.get(orderId) || null;
  }

  getAllOrders(): Order[] {
    return Array.from(this.orders.values());
  }
}
