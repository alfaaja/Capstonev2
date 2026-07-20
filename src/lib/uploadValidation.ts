import type { LocalUpload } from '../domain';

export const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_DESIGN_SIZE_BYTES = 10 * 1024 * 1024;
export const acceptedProofMimeTypes = ['image/jpeg', 'image/png', 'application/pdf'] as const;
export const acceptedDesignMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'application/pdf',
  'application/postscript',
  'application/octet-stream',
] as const;

export function toLocalUpload(asset: { uri: string; name: string; mimeType?: string | null; size?: number | null }): LocalUpload {
  return { uri: asset.uri, name: asset.name, mimeType: asset.mimeType ?? undefined, sizeBytes: asset.size ?? undefined };
}

export function validatePaymentProof(file: LocalUpload): string | undefined {
  if (!file.mimeType || !acceptedProofMimeTypes.includes(file.mimeType as typeof acceptedProofMimeTypes[number])) return 'Gunakan file JPG, PNG, atau PDF.';
  if (file.sizeBytes !== undefined && file.sizeBytes > MAX_PROOF_SIZE_BYTES) return 'Ukuran file maksimal 5 MB.';
  return undefined;
}

export function validateDesignFile(file: LocalUpload): string | undefined {
  const extension = file.name.split('.').pop()?.toLowerCase();
  const acceptedExtension = ['jpg', 'jpeg', 'png', 'svg', 'pdf', 'ai', 'cdr'].includes(extension ?? '');
  if (file.mimeType && !acceptedDesignMimeTypes.includes(file.mimeType as typeof acceptedDesignMimeTypes[number]) && !acceptedExtension) {
    return 'Gunakan file JPG, PNG, SVG, AI, CDR, atau PDF.';
  }
  if (!acceptedExtension && !file.mimeType) return 'Format file desain belum didukung.';
  if (file.sizeBytes !== undefined && file.sizeBytes > MAX_DESIGN_SIZE_BYTES) return 'Ukuran file maksimal 10 MB.';
  return undefined;
}

type PickerAsset = { uri: string; name: string; mimeType?: string | null; size?: number | null };
type PickerResult = { canceled: true } | { canceled: false; assets: PickerAsset[] };

export type PickedUploadResult =
  | { kind: 'cancelled' }
  | { kind: 'invalid'; message: string }
  | { kind: 'success'; file: LocalUpload };

export function resolvePickedUpload(result: PickerResult): PickedUploadResult {
  if (result.canceled) return { kind: 'cancelled' };
  const asset = result.assets[0];
  if (!asset) return { kind: 'invalid', message: 'File tidak ditemukan.' };
  const file = toLocalUpload(asset);
  const message = validatePaymentProof(file);
  return message ? { kind: 'invalid', message } : { kind: 'success', file };
}

export function resolvePickedDesignUpload(result: PickerResult): PickedUploadResult {
  if (result.canceled) return { kind: 'cancelled' };
  const asset = result.assets[0];
  if (!asset) return { kind: 'invalid', message: 'File tidak ditemukan.' };
  const file = toLocalUpload(asset);
  const message = validateDesignFile(file);
  return message ? { kind: 'invalid', message } : { kind: 'success', file };
}
