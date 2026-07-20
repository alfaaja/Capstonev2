export type LocalUpload = {
  uri: string;
  name: string;
  mimeType?: string;
  sizeBytes?: number;
};

export type UploadedFile = {
  bucket: string;
  path: string;
  publicUrl?: string;
};
