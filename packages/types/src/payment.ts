// =============================================================================
// Payment types
// =============================================================================

import { BaseEntity, Money } from './common';

export enum PaymentStatus {
  PENDING = 'PENDING',
  AUTHORIZED = 'AUTHORIZED',
  CAPTURED = 'CAPTURED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
  FAILED = 'FAILED',
}

export interface Payment extends BaseEntity {
  orderId: string;
  stripePaymentIntentId: string;
  status: PaymentStatus;
  amount: Money;
  platformFee: Money;
  supplierPayout: Money;
  capturedAt?: Date;
  refundedAt?: Date;
}

export interface CreatePaymentIntentRequest {
  orderId: string;
  amount: Money;
}

export interface RefundRequest {
  orderId: string;
  amount: Money;
  reason: string;
}
