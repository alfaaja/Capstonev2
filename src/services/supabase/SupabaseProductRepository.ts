import type { SupabaseClient } from '@supabase/supabase-js';

import { AppError, type Product, type ProductCategoryCode, type ProductFilters } from '../../domain';
import type { ProductRepository } from '../contracts';

type ProductRow = {
  id: string;
  name: string;
  category: string;
  price: number;
  original_price: number | null;
  image_urls: string[] | null;
  description: string;
  rating: number | null;
  review_count: number | null;
  sold_count: number | null;
  is_best_seller: boolean | null;
  is_new: boolean | null;
};

const productColumns = 'id,name,category,price,original_price,image_urls,description,rating,review_count,sold_count,is_best_seller,is_new';
const categories: ProductCategoryCode[] = ['jacket', 'cap', 'uniform', 'emblem', 'bag'];

function mapProduct(row: ProductRow): Product {
  if (!categories.includes(row.category as ProductCategoryCode)) {
    throw new AppError('VALIDATION', `Kategori produk tidak dikenal: ${row.category}`);
  }
  return {
    id: row.id,
    name: row.name,
    category: row.category as ProductCategoryCode,
    price: Number(row.price),
    originalPrice: row.original_price === null ? undefined : Number(row.original_price),
    imageUrls: row.image_urls ?? [],
    description: row.description,
    rating: Number(row.rating ?? 0),
    reviewCount: row.review_count ?? 0,
    soldCount: row.sold_count ?? 0,
    isBestSeller: row.is_best_seller ?? false,
    isNew: row.is_new ?? false,
    reviews: [],
  };
}

export class SupabaseProductRepository implements ProductRepository {
  public constructor(private readonly client: SupabaseClient) {}

  public async list(filters: ProductFilters = {}): Promise<Product[]> {
    let query = this.client.from('products').select(productColumns).order('name');
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.bestSellerOnly) query = query.eq('is_best_seller', true);
    if (filters.newOnly) query = query.eq('is_new', true);
    if (filters.query?.trim()) query = query.ilike('name', `%${filters.query.trim()}%`);
    const { data, error } = await query.returns<ProductRow[]>();
    if (error) throw new AppError('UNKNOWN', error.message);
    return data.map(mapProduct);
  }

  public async getById(id: string): Promise<Product> {
    const { data, error } = await this.client.from('products').select(productColumns).eq('id', id).single<ProductRow>();
    if (error || !data) throw new AppError(error?.code === 'PGRST116' ? 'NOT_FOUND' : 'UNKNOWN', error?.message ?? 'Produk tidak ditemukan.');
    return mapProduct(data);
  }
}
