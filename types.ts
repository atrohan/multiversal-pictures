
export type Ethnicity = string;

export interface GeneratedImageResult {
  id: string;
  ethnicity: Ethnicity;
  imageUrl: string | null;
  status: 'pending' | 'generating' | 'success' | 'error';
  error?: string;
}

export interface OriginalImage {
  file: File;
  dataUrl: string;
}
