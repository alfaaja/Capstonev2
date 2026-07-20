import { create } from 'zustand';
import type { CartLine, CartLineInput } from '../domain';

export type CartState = {
  items: CartLine[];
  addItem: (input: CartLineInput) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  setNotes: (id: string, notes: string) => void;
  setDesignFile: (id: string, designFile: CartLine['designFile']) => void;
  clear: () => void;
};

const signature = (line: CartLineInput) => [
  line.productId,
  line.embroideryType,
  line.embroiderySize,
  line.clothingSize ?? '',
].join(':');

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  addItem: (input) => set((state) => {
    const existing = state.items.find((item) => signature(item) === signature(input));
    if (existing) {
      return { items: state.items.map((item) => item.id === existing.id ? { ...item, quantity: item.quantity + Math.max(1, input.quantity) } : item) };
    }
    const id = input.id ?? `cart-${input.productId}-${state.items.length + 1}`;
    return { items: [...state.items, { ...input, id, quantity: Math.max(1, input.quantity) }] };
  }),
  updateQuantity: (id, quantity) => set((state) => ({
    items: quantity <= 0 ? state.items.filter((item) => item.id !== id) : state.items.map((item) => item.id === id ? { ...item, quantity } : item),
  })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  setNotes: (id, notes) => set((state) => ({ items: state.items.map((item) => item.id === id ? { ...item, notes } : item) })),
  setDesignFile: (id, designFile) => set((state) => ({ items: state.items.map((item) => item.id === id ? { ...item, designFile } : item) })),
  clear: () => set({ items: [] }),
}));

export const selectCartCount = (state: CartState) => state.items.reduce((count, item) => count + item.quantity, 0);
export const selectCartSubtotal = (state: CartState) => state.items.reduce((total, item) => total + (item.unitPriceSnapshot ?? 0) * item.quantity, 0);
