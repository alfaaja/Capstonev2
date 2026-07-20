import type {
  CreateOrderInput,
  Order,
  OrderStatusUpdate,
  PaymentProofInput,
} from '../../domain/orders';
import type { LocalUpload, UploadedFile } from '../../domain/uploads';

export interface OrderRepository {
  listMine(): Promise<Order[]>;
  /**
   * Daftar operasional lintas pelanggan. Adapter backend wajib membatasi akses
   * ini dengan otorisasi server/RLS; screen hanya memakai kontrak ini.
   */
  listAll(): Promise<Order[]>;
  getById(id: string): Promise<Order>;
  create(input: CreateOrderInput): Promise<Order>;
  updateStatus(id: string, input: OrderStatusUpdate): Promise<Order>;
  uploadDesign(file: LocalUpload): Promise<UploadedFile>;
  uploadPaymentProof(input: PaymentProofInput): Promise<UploadedFile>;
}
