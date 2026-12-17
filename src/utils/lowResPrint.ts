const lowResCache = new Map<string, string>();

async function compressImageToLowRes(
  originalUrl: string,
  maxDimension: number,
  quality: number
): Promise<string | null> {
  const cacheKey = `${originalUrl}|${maxDimension}|${quality}`;
  const cached = lowResCache.get(cacheKey);
  if (cached) return cached;

  try {
    const fetchUrl = originalUrl.startsWith('/')
      ? originalUrl
      : `/api/image-proxy?url=${encodeURIComponent(originalUrl)}`;
    const response = await fetch(fetchUrl);
    if (!response.ok) return null;

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Image decode failed'));
        image.src = objectUrl;
      });

      const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const targetW = Math.max(1, Math.round((img.naturalWidth || maxDimension) * scale));
      const targetH = Math.max(1, Math.round((img.naturalHeight || maxDimension) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // White background prevents transparent PNGs from turning black when encoded as JPEG
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      lowResCache.set(cacheKey, dataUrl);
      return dataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  }
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  let nextIdx = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIdx < items.length) {
      const current = items[nextIdx++];
      await worker(current);
    }
  });
  await Promise.all(runners);
}

/**
 * Downsamples all images inside the training sheet to low-resolution compressed JPEGs
 * before invoking window.print(), then restores the crisp originals after printing.
 */
export async function printLowQualityPdf(): Promise<void> {
  const sheet = document.querySelector('[data-print-sheet]');
  if (!sheet) {
    window.print();
    return;
  }

  const imgs = Array.from(sheet.querySelectorAll('img'));
  const originals: { img: HTMLImageElement; src: string; loading: string }[] = [];

  await runWithConcurrency(imgs, 6, async (img) => {
    const src = img.getAttribute('src') || '';
    if (!src || src.startsWith('data:')) return;

    const isHero = img.dataset.printRole === 'hero';
    const maxDim = isHero ? 360 : 200;
    const quality = isHero ? 0.45 : 0.36;

    const compressed = await compressImageToLowRes(src, maxDim, quality);
    if (compressed) {
      originals.push({
        img,
        src,
        loading: img.getAttribute('loading') || 'lazy',
      });
      img.setAttribute('loading', 'eager');
      img.src = compressed;
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {});
      }
    }
  });

  const restore = () => {
    for (const entry of originals) {
      entry.img.src = entry.src;
      entry.img.setAttribute('loading', entry.loading);
    }
  };

  let restored = false;
  const handleAfterPrint = () => {
    if (restored) return;
    restored = true;
    window.removeEventListener('afterprint', handleAfterPrint);
    restore();
  };

  window.addEventListener('afterprint', handleAfterPrint);
  // Allow one animation frame for swapped data URLs to paint before opening print dialog
  await new Promise((r) => requestAnimationFrame(() => r(undefined)));
  window.print();

  // Safety fallback in case browser blocks/defers afterprint
  setTimeout(handleAfterPrint, 1500);
}
