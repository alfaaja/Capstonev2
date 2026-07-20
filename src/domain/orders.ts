import type { CartLine } from './cart';
import type { LocalUpload, UploadedFile } from './uploads';

export type OrderStatusCode =
  | 'awaiting_payment'
  | 'awaiting_verification'
  | 'processing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export type TrackingStep = {
  code: string;
  label: string;
  description: string;
  done: boolean;
  completedAt?: string;
};

export type ShippingMethod = {
  id: string;
  name: string;
  cost: number;
  estimatedDays?: string;
};

export type PaymentMethod = {
  id: string;
  name: string;
  description: string;
};

export type Order = {
  id: string;
  userId: string;
  items: CartLine[];
  status: OrderStatusCode;
  shippingMethod: ShippingMethod;
  shippingCost: number;
  paymentMethod: PaymentMethod;
  paymentProof?: UploadedFile;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  trackingSteps: TrackingStep[];
  notes?: string;
  estimatedDays?: number;
  addressId?: string;
  addressLabel?: string;
  customerName: string;
  customerPhone: string;
};

export type CreateOrderInput = {
  userId: string;
  items: CartLine[];
  shippingMethodId: string;
  paymentMethodId: string;
  addressId?: string;
  notes?: string;
};

export type OrderStatusUpdate = {
  status: OrderStatusCode;
  notes?: string;
};

export type PaymentProofInput = {
  orderId: string;
  file: LocalUpload;
};

export const orderStatusLabels: Record<OrderStatusCode, string> = {
  awaiting_payment: 'Menunggu Pembayaran',
  awaiting_verification: 'Menunggu Verifikasi',
  processing: 'Diproses',
  shipped: 'Dikirim',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};
