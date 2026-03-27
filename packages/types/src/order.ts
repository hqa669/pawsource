// =============================================================================
// Order types — state machine, items, checkout
// =============================================================================

import { BaseEntity, Money } from './common';

/** Order status — the state machine. Transitions are one-way only. */
export enum OrderStatus {
  PLACED = 'PLACED',
  PAYMENT_HELD = 'PAYMENT_HELD',
  SUPPLIER_CONFIRMED = 'SUPPLIER_CONFIRMED',
  SHIPPED_CN = 'SHIPPED_CN',
  CUSTOMS_CLEARING = 'CUSTOMS_CLEARING',
  IN_TRANSIT_US = 'IN_TRANSIT_US',
  DELIVERED = 'DELIVERED',
  SETTLED = 'SETTLED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED',
}

/** Valid state transitions */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PLACED]: [OrderStatus.PAYMENT_HELD, OrderStatus.CANCELLED],
  [OrderStatus.PAYMENT_HELD]: [OrderStatus.SUPPLIER_CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.SUPPLIER_CONFIRMED]: [OrderStatus.SHIPPED_CN, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPED_CN]: [OrderStatus.CUSTOMS_CLEARING],
  [OrderStatus.CUSTOMS_CLEARING]: [OrderStatus.IN_TRANSIT_US, OrderStatus.CANCELLED],
  [OrderStatus.IN_TRANSIT_US]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [OrderStatus.SETTLED, OrderStatus.DISPUTED],
  [OrderStatus.SETTLED]: [],
  [OrderStatus.CANCELLED]: [],
  [OrderStatus.DISPUTED]: [OrderStatus.SETTLED, OrderStatus.CANCELLED],
};

/** Order entity */
export interface Order extends BaseEntity {
  buyerId: string;
  supplierId: string;
  status: OrderStatus;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: Money;
  shippingCost: Money;
  taxEstimate: Money;
  dutyEstimate: Money;
  total: Money;
  paymentIntentId?: string;
  trackingNumber?: string;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  settledAt?: Date;
}

/** Order item */
export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: Money;
  lineTotal: Money;
}

/** Shipping address (US only in MVP) */
export interface ShippingAddress {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: 'US';
  phone: string;
}

/** Create order request */
export interface CreateOrderRequest {
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  shippingAddressId: string;
}

/** Order summary (for list views) */
export interface OrderSummary {
  id: string;
  status: OrderStatus;
  total: Money;
  itemCount: number;
  createdAt: Date;
  estimatedDelivery?: Date;
}

/** Check if a transition is valid */
export function isValidTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}
