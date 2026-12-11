import { useEffect, useState } from 'react';

const spriteCache = new Map<string, string>();

function isOuterWhite(r: number, g: number, b: number): boolean {
  return r >= 242 && g >= 242 && b >= 242;
}

/**
 * Removes only the outer pure-white background using edge flood-fill (BFS)
 * so white maid apron, cuffs, and headband remain intact.
 */
function processImageToTransparent(src: string): Promise<string> {
  const cached = spriteCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueueIfWhite = (x: number, y: number) => {
          const idx = y * w + x;
          if (visited[idx]) return;
          const p = idx * 4;
          if (isOuterWhite(data[p], data[p + 1], data[p + 2])) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueueIfWhite(x, 0);
          enqueueIfWhite(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          enqueueIfWhite(0, y);
          enqueueIfWhite(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          const p = idx * 4;
          data[p + 3] = 0;

          const x = idx % w;
          const y = (idx - x) / w;

          if (x > 0) enqueueIfWhite(x - 1, y);
          if (x + 1 < w) enqueueIfWhite(x + 1, y);
          if (y > 0) enqueueIfWhite(x, y - 1);
          if (y + 1 < h) enqueueIfWhite(x, y + 1);
        }

        // Soften 1px fringe adjacent to transparent background
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            const p = idx * 4;
            const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
            if (lum < 210) continue;
            const hasBgNeighbor =
              visited[idx - 1] ||
              visited[idx + 1] ||
              visited[idx - w] ||
              visited[idx + w];
            if (hasBgNeighbor) {
              data[p + 3] = Math.round(data[p + 3] * 0.45);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const result = canvas.toDataURL('image/png');
        spriteCache.set(src, result);
        resolve(result);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export function useTransparentSprite(src: string): string {
  const [processed, setProcessed] = useState<string>(() => spriteCache.get(src) ?? src);

  useEffect(() => {
    let cancelled = false;
    processImageToTransparent(src).then((out) => {
      if (!cancelled) setProcessed(out);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return processed;
}
