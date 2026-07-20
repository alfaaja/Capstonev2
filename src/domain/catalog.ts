export type ProductCategoryCode =
  | 'jacket'
  | 'cap'
  | 'uniform'
  | 'emblem'
  | 'bag';

export type EmbroideryTypeCode = 'standard' | 'raised' | 'manual' | 'twelve_color';
export type EmbroiderySizeCode = '1_5_cm' | '6_10_cm' | '11_15_cm' | '16_20_cm' | '20_25_cm';
export type ClothingSizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'XXXL';

export type Review = {
  id: string;
  userName: string;
  avatarUrl?: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type Product = {
  id: string;
  name: string;
  category: ProductCategoryCode;
  price: number;
  originalPrice?: number;
  imageUrls: string[];
  description: string;
  rating: number;
  reviewCount: number;
  soldCount: number;
  isBestSeller: boolean;
  isNew: boolean;
  reviews: Review[];
};

export type ProductFilters = {
  category?: ProductCategoryCode;
  query?: string;
  bestSellerOnly?: boolean;
  newOnly?: boolean;
};

export const embroideryTypeLabels: Record<EmbroideryTypeCode, string> = {
  standard: 'Bordir Biasa',
  raised: 'Bordir Timbul',
  manual: 'Bordir Manual',
  twelve_color: 'Bordir 12 Warna',
};

export const embroiderySizeLabels: Record<EmbroiderySizeCode, string> = {
  '1_5_cm': '1–5 CM',
  '6_10_cm': '6–10 CM',
  '11_15_cm': '11–15 CM',
  '16_20_cm': '16–20 CM',
  '20_25_cm': '20–25 CM',
};

export const clothingSizeLabels: Record<ClothingSizeCode, string> = {
  XS: 'XS',
  S: 'S',
  M: 'M',
  L: 'L',
  XL: 'XL',
  XXL: 'XXL',
  XXXL: 'XXXL',
};
