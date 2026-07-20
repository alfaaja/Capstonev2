import type {
  ClothingSizeCode,
  EmbroiderySizeCode,
  EmbroideryTypeCode,
} from './catalog';
import type { LocalUpload } from './uploads';

export type CartLine = {
  id: string;
  productId: string;
  quantity: number;
  embroideryType: EmbroideryTypeCode;
  embroiderySize: EmbroiderySizeCode;
  clothingSize?: ClothingSizeCode;
  notes?: string;
  designFile?: LocalUpload;
  unitPriceSnapshot?: number;
};

export type CartLineInput = Omit<CartLine, 'id'> & { id?: string };
