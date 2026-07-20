import type { Product, ProductFilters } from '../../domain/catalog';

export interface ProductRepository {
  list(filters?: ProductFilters): Promise<Product[]>;
  getById(id: string): Promise<Product>;
}
