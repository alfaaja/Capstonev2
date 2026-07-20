import type { StoreInfo } from '../../domain/store';

export interface StoreRepository {
  getInfo(): Promise<StoreInfo>;
}
