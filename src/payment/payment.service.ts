import { Injectable, BadRequestException } from '@nestjs/common';

export interface PaymentReservation {
  paymentId: string;
  orderId: string;
  amount: number;
  status: 'reserved' | 'cancelled';
}

@Injectable()
export class PaymentService {
  private reservations = new Map<string, PaymentReservation>();

  reserve(orderId: string, amount: number): { paymentId: string } {
    if (amount > 10000) {
      throw new BadRequestException('Insufficient funds');
    }

    const paymentId = `payment-${Date.now()}-${Math.random()}`;
    
    this.reservations.set(paymentId, {
      paymentId,
      orderId,
      amount,
      status: 'reserved',
    });

    return { paymentId };
  }

  cancel(paymentId: string): { success: boolean } {
    const reservation = this.reservations.get(paymentId);
    
    if (!reservation) {
      return { success: true };
    }

    reservation.status = 'cancelled';
    return { success: true };
  }

  getStatus(paymentId: string) {
    return this.reservations.get(paymentId) || null;
  }
}
