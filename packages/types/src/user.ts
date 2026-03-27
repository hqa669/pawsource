// =============================================================================
// User types
// =============================================================================

import { BaseEntity, UserRole } from './common';

export interface User extends BaseEntity {
  email: string;
  role: UserRole;
  name: string;
  phone?: string;
  emailVerified: boolean;
  auth0Id: string;
}

export interface BuyerProfile extends User {
  role: UserRole.BUYER;
  addresses: import('./order').ShippingAddress[];
}

export interface SupplierProfile extends User {
  role: UserRole.SUPPLIER;
  companyName: string;
  businessLicense?: string;
  fdaRegistrationId?: string;
  verificationStatus: SupplierVerificationStatus;
}

export enum SupplierVerificationStatus {
  PENDING = 'PENDING',
  DOCUMENTS_SUBMITTED = 'DOCUMENTS_SUBMITTED',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}
