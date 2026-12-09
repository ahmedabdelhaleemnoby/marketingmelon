export interface UploadedMediaResult {
  cleanUrl: string;
  fileName: string;
  type: string;
  isVideo: boolean;
}

export async function uploadMediaFile(file: File, slot = 'general'): Promise<UploadedMediaResult> {
  const body = new FormData();
  body.set('file', file);
  body.set('slot', slot);
  const res = await fetch('/api/admin/upload', { method: 'POST', body });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Failed to upload ${file.name}`);
  }
  return {
    cleanUrl: data.cleanUrl as string,
    fileName: data.fileName as string,
    type: (data.type as string) || file.type,
    isVideo: ((data.type as string) || file.type).startsWith('video/'),
  };
}

export async function uploadMultipleMediaFiles(
  files: File[],
  slot = 'general',
  onProgress?: (done: number, total: number) => void
): Promise<{ uploaded: UploadedMediaResult[]; errors: string[] }> {
  const uploaded: UploadedMediaResult[] = [];
  const errors: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    try {
      const result = await uploadMediaFile(file, slot);
      uploaded.push(result);
    } catch (err) {
      errors.push(`${file.name}: ${err instanceof Error ? err.message : 'Upload failed'}`);
    }
    onProgress?.(i + 1, files.length);
  }

  return { uploaded, errors };
}

export function slugify(text: string, fallbackPrefix = 'item'): string {
  const clean = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || `${fallbackPrefix}-${Date.now().toString(36)}`;
}
