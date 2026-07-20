import type { CartLine } from '../../domain/cart';

export interface CartPersistence {
  load(): Promise<CartLine[]>;
  save(lines: CartLine[]): Promise<void>;
  clear(): Promise<void>;
}
