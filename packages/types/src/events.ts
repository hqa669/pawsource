// =============================================================================
// Domain events — async communication between services
// =============================================================================
// Event names follow: domain.action.past_tense
// Events are immutable facts. Consumers must be idempotent.
// =============================================================================

import { OrderStatus } from './order';
import { PaymentStatus } from './payment';
import { ShipmentStatus } from './shipment';

/** Base event envelope */
export interface DomainEvent<T = unknown> {
  eventId: string;
  eventType: string;
  timestamp: Date;
  correlationId: string;
  payload: T;
}

// --- Order events ---

export interface OrderPlacedEvent
  extends DomainEvent<{
    orderId: string;
    buyerId: string;
    supplierId: string;
    totalAmount: number;
    currency: string;
    itemCount: number;
  }> {
  eventType: 'order.placed';
}

export interface OrderStatusChangedEvent
  extends DomainEvent<{
    orderId: string;
    previousStatus: OrderStatus;
    newStatus: OrderStatus;
    changedBy: string;
  }> {
  eventType: 'order.status.changed';
}

// --- Payment events ---

export interface PaymentAuthorizedEvent
  extends DomainEvent<{
    orderId: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
  }> {
  eventType: 'payment.authorized';
}

export interface PaymentCapturedEvent
  extends DomainEvent<{
    orderId: string;
    paymentIntentId: string;
    amount: number;
    platformFee: number;
  }> {
  eventType: 'payment.captured';
}

// --- Shipment events ---

export interface ShipmentStatusChangedEvent
  extends DomainEvent<{
    shipmentId: string;
    orderId: string;
    previousStatus: ShipmentStatus;
    newStatus: ShipmentStatus;
    trackingNumber: string;
  }> {
  eventType: 'shipment.status.changed';
}

/** Union of all event types */
export type PawSourceEvent =
  | OrderPlacedEvent
  | OrderStatusChangedEvent
  | PaymentAuthorizedEvent
  | PaymentCapturedEvent
  | ShipmentStatusChangedEvent;
