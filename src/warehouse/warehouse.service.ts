import { Injectable, BadRequestException } from '@nestjs/common';

export interface WarehouseReservation {
  reservationId: string;
  orderId: string;
  itemId: string;
  quantity: number;
  status: 'reserved' | 'cancelled';
}

@Injectable()
export class WarehouseService {
  private reservations = new Map<string, WarehouseReservation>();
  private inventory = new Map<string, number>([
    ['item-1', 10],
    ['item-2', 5],
    ['item-3', 0],
  ]);

  reserve(orderId: string, itemId: string, quantity: number): { reservationId: string } {
    const available = this.inventory.get(itemId) || 0;
    
    if (available < quantity) {
      throw new BadRequestException(`Item ${itemId} is out of stock`);
    }

    const reservationId = `warehouse-${Date.now()}-${Math.random()}`;
    
    this.reservations.set(reservationId, {
      reservationId,
      orderId,
      itemId,
      quantity,
      status: 'reserved',
    });

    this.inventory.set(itemId, available - quantity);

    return { reservationId };
  }

  cancel(reservationId: string): { success: boolean } {
    const reservation = this.reservations.get(reservationId);
    
    if (!reservation) {
      return { success: true };
    }

    if (reservation.status === 'reserved') {
      const available = this.inventory.get(reservation.itemId) || 0;
      this.inventory.set(reservation.itemId, available + reservation.quantity);
      reservation.status = 'cancelled';
    }

    return { success: true };
  }

  getStatus(reservationId: string) {
    return this.reservations.get(reservationId) || null;
  }
}
