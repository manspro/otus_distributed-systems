import { Injectable, BadRequestException } from '@nestjs/common';

export interface DeliveryReservation {
  reservationId: string;
  orderId: string;
  timeSlot: string;
  status: 'reserved' | 'cancelled';
}

@Injectable()
export class DeliveryService {
  private reservations = new Map<string, DeliveryReservation>();
  private availableSlots = new Set<string>([
    '2024-01-01T10:00',
    '2024-01-01T14:00',
    '2024-01-01T18:00',
  ]);

  reserve(orderId: string, timeSlot: string): { reservationId: string } {
    if (!this.availableSlots.has(timeSlot)) {
      throw new BadRequestException(`Time slot ${timeSlot} is not available`);
    }

    const reservationId = `delivery-${Date.now()}-${Math.random()}`;
    
    this.reservations.set(reservationId, {
      reservationId,
      orderId,
      timeSlot,
      status: 'reserved',
    });

    this.availableSlots.delete(timeSlot);

    return { reservationId };
  }

  cancel(reservationId: string): { success: boolean } {
    const reservation = this.reservations.get(reservationId);
    
    if (!reservation) {
      return { success: true };
    }

    if (reservation.status === 'reserved') {
      this.availableSlots.add(reservation.timeSlot);
      reservation.status = 'cancelled';
    }

    return { success: true };
  }

  getStatus(reservationId: string) {
    return this.reservations.get(reservationId) || null;
  }

  getAvailableSlots() {
    return Array.from(this.availableSlots);
  }
}
