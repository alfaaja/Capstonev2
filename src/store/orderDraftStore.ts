import { create } from 'zustand';
import type { CartLine, LocalUpload } from '../domain';

export type OrderDraft = {
  items: CartLine[];
  shippingMethodId?: string;
  paymentMethodId?: string;
  addressId?: string;
  notes?: string;
  designFile?: LocalUpload;
};

export type OrderDraftState = OrderDraft & {
  setItems: (items: CartLine[]) => void;
  setShippingMethod: (shippingMethodId: string) => void;
  setPaymentMethod: (paymentMethodId: string) => void;
  setAddress: (addressId: string) => void;
  setNotes: (notes: string) => void;
  setDesignFile: (designFile: LocalUpload | undefined) => void;
  reset: () => void;
};

const emptyDraft = (): OrderDraft => ({ items: [] });

export const useOrderDraftStore = create<OrderDraftState>()((set) => ({
  ...emptyDraft(),
  setItems: (items) => set({ items }),
  setShippingMethod: (shippingMethodId) => set({ shippingMethodId }),
  setPaymentMethod: (paymentMethodId) => set({ paymentMethodId }),
  setAddress: (addressId) => set({ addressId }),
  setNotes: (notes) => set({ notes }),
  setDesignFile: (designFile) => set({ designFile }),
  reset: () => set(emptyDraft()),
}));
