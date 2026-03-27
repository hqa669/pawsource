// =============================================================================
// Shipment types
// =============================================================================

import { BaseEntity } from './common';

export enum ShipmentLeg {
  CN_DOMESTIC = 'CN_DOMESTIC',
  INTERNATIONAL = 'INTERNATIONAL',
  US_LAST_MILE = 'US_LAST_MILE',
}

export enum ShipmentStatus {
  PENDING = 'PENDING',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  CUSTOMS_CLEARING = 'CUSTOMS_CLEARING',
  CUSTOMS_CLEARED = 'CUSTOMS_CLEARED',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  EXCEPTION = 'EXCEPTION',
}

export interface Shipment extends BaseEntity {
  orderId: string;
  leg: ShipmentLeg;
  carrier: string;
  trackingNumber: string;
  status: ShipmentStatus;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  fdaPriorNoticeId?: string;
  customsEntryNumber?: string;
}

export interface TrackingEvent {
  timestamp: Date;
  status: ShipmentStatus;
  location?: string;
  description: string;
}
