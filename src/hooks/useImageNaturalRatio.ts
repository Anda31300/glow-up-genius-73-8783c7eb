import { useEffect, useState } from 'react';

/**
 * Natural width/height ratio of an image, or null until loaded.
 *
 * Before/after comparison containers are shaped from the AFTER image's ratio:
 * the generated result is displayed uncropped (ground truth, including
 * outpainted output formats) and the before, rendered with object-cover in
 * the same frame, is automatically scale-matched on the preserved dimension.
 * Uses a detached Image() so it works with any rendering component; the
 * browser cache makes this free for already-displayed URLs.
 */
export function useImageNaturalRatio(src: string | null | undefined): number | null {
  const [ratio, setRatio] = useState<number | null>(null);

  useEffect(() => {
    setRatio(null);
    if (!src) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled && img.naturalWidth > 0 && img.naturalHeight > 0) {
        setRatio(img.naturalWidth / img.naturalHeight);
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return ratio;
}
