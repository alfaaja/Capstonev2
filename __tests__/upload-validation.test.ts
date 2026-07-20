import {
  MAX_PROOF_SIZE_BYTES,
  resolvePickedUpload,
  validatePaymentProof,
} from '../src/lib/uploadValidation';

describe('payment proof validation', () => {
  it('accepts a JPEG proof inside the size limit', () => {
    expect(validatePaymentProof({ uri: 'file:///proof.jpg', name: 'proof.jpg', mimeType: 'image/jpeg', sizeBytes: 1024 })).toBeUndefined();
  });

  it('rejects an unsupported type and an oversized proof', () => {
    expect(validatePaymentProof({ uri: 'file:///proof.gif', name: 'proof.gif', mimeType: 'image/gif', sizeBytes: 1024 })).toBe('Gunakan file JPG, PNG, atau PDF.');
    expect(validatePaymentProof({ uri: 'file:///proof.pdf', name: 'proof.pdf', mimeType: 'application/pdf', sizeBytes: MAX_PROOF_SIZE_BYTES + 1 })).toBe('Ukuran file maksimal 5 MB.');
  });

  it('keeps picker cancel and empty picker states explicit', () => {
    expect(resolvePickedUpload({ canceled: true })).toEqual({ kind: 'cancelled' });
    expect(resolvePickedUpload({ canceled: false, assets: [] })).toEqual({ kind: 'invalid', message: 'File tidak ditemukan.' });
  });
});
