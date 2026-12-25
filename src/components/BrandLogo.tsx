import React, { useEffect, useState } from 'react';
import { APP_LOGO_URL } from '../data/seed';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

let cachedTransparentLogo: string | null = null;
let processingPromise: Promise<string | null> | null = null;

/**
 * Attempts to fetch the logo with CORS enabled, removes edge-connected
 * light/white background pixels with feathered anti-aliasing, and tightly
 * crops empty margins so a crisp white contour hugs the emblem directly.
 * Returns null gracefully when CORS blocks canvas readback.
 */
function buildTransparentLogo(): Promise<string | null> {
  if (cachedTransparentLogo) return Promise.resolve(cachedTransparentLogo);
  if (processingPromise) return processingPromise;

  processingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(null);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const corners = [
          [0, 0],
          [w - 1, 0],
          [0, h - 1],
          [w - 1, h - 1],
        ];
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        let bgCount = 0;

        for (const [cx, cy] of corners) {
          const i = (cy * w + cx) * 4;
          if (data[i + 3] > 200) {
            bgR += data[i];
            bgG += data[i + 1];
            bgB += data[i + 2];
            bgCount++;
          }
        }

        if (bgCount > 0) {
          bgR /= bgCount;
          bgG /= bgCount;
          bgB /= bgCount;
          const maxC = Math.max(bgR, bgG, bgB);
          const minC = Math.min(bgR, bgG, bgB);
          const isLightNeutralBg = maxC >= 205 && maxC - minC <= 40;

          if (isLightNeutralBg) {
            const visited = new Uint8Array(w * h);
            const queue: number[] = [];

            const colorDist = (idx: number) => {
              const p = idx * 4;
              const dr = data[p] - bgR;
              const dg = data[p + 1] - bgG;
              const db = data[p + 2] - bgB;
              return Math.sqrt(dr * dr + dg * dg + db * db);
            };

            const hardThreshold = 45;
            const softThreshold = 88;

            for (let x = 0; x < w; x++) {
              const top = x;
              const bottom = (h - 1) * w + x;
              if (!visited[top] && colorDist(top) <= softThreshold) {
                visited[top] = 1;
                queue.push(top);
              }
              if (!visited[bottom] && colorDist(bottom) <= softThreshold) {
                visited[bottom] = 1;
                queue.push(bottom);
              }
            }
            for (let y = 0; y < h; y++) {
              const left = y * w;
              const right = y * w + (w - 1);
              if (!visited[left] && colorDist(left) <= softThreshold) {
                visited[left] = 1;
                queue.push(left);
              }
              if (!visited[right] && colorDist(right) <= softThreshold) {
                visited[right] = 1;
                queue.push(right);
              }
            }

            let head = 0;
            while (head < queue.length) {
              const idx = queue[head++];
              const dist = colorDist(idx);
              const p = idx * 4;

              if (dist <= hardThreshold) {
                data[p + 3] = 0;
              } else {
                const factor =
                  (dist - hardThreshold) / (softThreshold - hardThreshold);
                data[p + 3] = Math.round(data[p + 3] * factor);
              }

              if (dist <= hardThreshold + 18) {
                const x = idx % w;
                const y = (idx - x) / w;
                if (x > 0 && !visited[idx - 1] && colorDist(idx - 1) <= softThreshold) {
                  visited[idx - 1] = 1;
                  queue.push(idx - 1);
                }
                if (x < w - 1 && !visited[idx + 1] && colorDist(idx + 1) <= softThreshold) {
                  visited[idx + 1] = 1;
                  queue.push(idx + 1);
                }
                if (y > 0 && !visited[idx - w] && colorDist(idx - w) <= softThreshold) {
                  visited[idx - w] = 1;
                  queue.push(idx - w);
                }
                if (y < h - 1 && !visited[idx + w] && colorDist(idx + w) <= softThreshold) {
                  visited[idx + w] = 1;
                  queue.push(idx + w);
                }
              }
            }

            ctx.putImageData(imageData, 0, 0);
          }
        }

        // Tightly crop transparent padding
        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 16) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        let finalDataUrl: string;
        if (maxX >= minX && maxY >= minY) {
          const cropW = maxX - minX + 1;
          const cropH = maxY - minY + 1;
          const pad = Math.round(Math.max(cropW, cropH) * 0.05);
          const outCanvas = document.createElement('canvas');
          outCanvas.width = cropW + pad * 2;
          outCanvas.height = cropH + pad * 2;
          const outCtx = outCanvas.getContext('2d');
          if (outCtx) {
            outCtx.drawImage(
              canvas,
              minX,
              minY,
              cropW,
              cropH,
              pad,
              pad,
              cropW,
              cropH,
            );
            finalDataUrl = outCanvas.toDataURL('image/png');
          } else {
            finalDataUrl = canvas.toDataURL('image/png');
          }
        } else {
          finalDataUrl = canvas.toDataURL('image/png');
        }

        cachedTransparentLogo = finalDataUrl;

        const iconLink = document.querySelector<HTMLLinkElement>(
          'link[rel="icon"]',
        );
        if (iconLink) {
          iconLink.type = 'image/png';
          iconLink.href = finalDataUrl;
        }

        resolve(finalDataUrl);
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = APP_LOGO_URL;
  });

  return processingPromise;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const [transparentSrc, setTransparentSrc] = useState<string | null>(
    cachedTransparentLogo,
  );
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    if (!cachedTransparentLogo) {
      buildTransparentLogo().then((result) => {
        if (active && result) setTransparentSrc(result);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const sizeClass =
    size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
        ? 'w-14 h-14 sm:w-16 sm:h-16'
        : 'w-12 h-12 sm:w-[54px] sm:h-[54px]';

  if (hasError) {
    return (
      <span
        className={`inline-flex items-center justify-center ${sizeClass} bg-primary text-on-primary rounded-full ring-2 ring-white/95 font-headline text-title-lg shrink-0`}
      >
        SH
      </span>
    );
  }

  // When transparent PNG is ready, wrap only the actual emblem edge in a crisp white outline
  if (transparentSrc) {
    return (
      <span
        className={`inline-flex items-center justify-center ${sizeClass} bg-transparent shrink-0`}
      >
        <img
          src={transparentSrc}
          alt="Logo SAR Hidayatullah"
          className="w-full h-full object-contain bg-transparent"
          style={{
            filter:
              'drop-shadow(1px 0 0 #FFFFFF) drop-shadow(-1px 0 0 #FFFFFF) drop-shadow(0 1px 0 #FFFFFF) drop-shadow(0 -1px 0 #FFFFFF) drop-shadow(0 2px 5px rgba(0,0,0,0.4))',
          }}
        />
      </span>
    );
  }

  // Fallback for raw JPEG when CORS prevents pixel extraction: clip square white corners into a clean circle with a crisp white edge outline
  return (
    <span
      className={`inline-flex items-center justify-center ${sizeClass} rounded-full overflow-hidden ring-2 ring-white/95 bg-transparent shrink-0 shadow-sm`}
    >
      <img
        src={APP_LOGO_URL}
        alt="Logo SAR Hidayatullah"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover scale-[1.04]"
      />
    </span>
  );
};
