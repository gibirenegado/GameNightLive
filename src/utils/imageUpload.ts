/**
 * Reads an uploaded image File and returns a compact browser-safe data URL
 * (max 640x480) suitable for real-time WebSocket broadcast and local storage.
 */
export async function readAndResizeFloorImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or SVG).');
  }

  if (file.type === 'image/svg+xml') {
    const rawSvg = await file.text();
    const cleanSvg = rawSvg
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    return `data:image/svg+xml;utf8,${encodeURIComponent(cleanSvg)}`;
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxW = 640;
      const maxH = 480;
      const scale = Math.min(1, maxW / (img.width || maxW), maxH / (img.height || maxH));
      const targetW = Math.max(1, Math.round((img.width || maxW) * scale));
      const targetH = Math.max(1, Math.round((img.height || maxH) * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const webp = canvas.toDataURL('image/webp', 0.85);
      if (webp.startsWith('data:image/webp')) {
        resolve(webp);
        return;
      }
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
