// =============================================================================
// Product types
// =============================================================================

import { BaseEntity, Money } from './common';

export interface Product extends BaseEntity {
  supplierId: string;
  sku: string;
  nameEn: string;
  nameCn: string;
  descriptionEn: string;
  descriptionCn: string;
  category: ProductCategory;
  images: string[];
  price: Money;
  weightGrams: number;
  ingredients: string[];
  guaranteedAnalysis?: GuaranteedAnalysis;
  hsCode: string;
  fdaComplianceStatus: ComplianceStatus;
  isActive: boolean;
  stockQuantity: number;
}

export interface GuaranteedAnalysis {
  crudeProteinMin: number;
  crudeFatMin: number;
  crudeFiberMax: number;
  moistureMax: number;
}

export enum ProductCategory {
  DRY_FOOD = 'DRY_FOOD',
  WET_FOOD = 'WET_FOOD',
  TREATS = 'TREATS',
  SUPPLEMENTS = 'SUPPLEMENTS',
}

export enum ComplianceStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REQUIRES_CHANGES = 'REQUIRES_CHANGES',
}

export interface ProductSearchQuery {
  query?: string;
  category?: ProductCategory;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price' | 'rating' | 'newest';
  sortDirection?: 'asc' | 'desc';
}

export interface ProductSummary {
  id: string;
  nameEn: string;
  price: Money;
  mainImage: string;
  category: ProductCategory;
  averageRating?: number;
  reviewCount: number;
}
