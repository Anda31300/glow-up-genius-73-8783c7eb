/**
 * Image Optimization Utilities
 * Handles image resizing and compression for AI payload optimization
 */

interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * Calculate new dimensions maintaining aspect ratio
 */
function calculateNewDimensions(
  current: ImageDimensions,
  maxDimension: number
): ImageDimensions {
  const { width, height } = current;

  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }

  const aspectRatio = width / height;

  if (width > height) {
    return {
      width: maxDimension,
      height: Math.round(maxDimension / aspectRatio),
    };
  } else {
    return {
      width: Math.round(maxDimension * aspectRatio),
      height: maxDimension,
    };
  }
}

/**
 * Decode base64 image and get dimensions
 * Note: This is a placeholder for actual image processing
 * In production, you'd use a proper image library
 */
async function getImageInfo(base64Data: string): Promise<{
  data: Uint8Array;
  mimeType: string;
}> {
  // Remove data URL prefix if present
  const base64Clean = base64Data.replace(/^data:image\/\w+;base64,/, '');

  // Decode base64
  const binaryString = atob(base64Clean);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // Detect image type from magic bytes
  let mimeType = 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50) {
    mimeType = 'image/png';
  } else if (bytes[0] === 0xFF && bytes[1] === 0xD8) {
    mimeType = 'image/jpeg';
  } else if (bytes[0] === 0x47 && bytes[1] === 0x49) {
    mimeType = 'image/gif';
  }

  return { data: bytes, mimeType };
}

/**
 * Optimize image for AI processing
 * Reduces size if exceeds threshold while maintaining quality
 *
 * @param base64Image - Base64 encoded image
 * @param maxDimension - Maximum width/height (default: 1280px)
 * @param targetSizeMB - Target size in MB (default: 1.5MB)
 * @returns Optimized base64 image
 */
export async function optimizeImageForAI(
  base64Image: string,
  maxDimension: number = 1280,
  targetSizeMB: number = 1.5
): Promise<string> {
  try {
    // Quick size check
    const sizeInBytes = (base64Image.length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    if (sizeInMB <= targetSizeMB) {
      console.log(
        `[imageOptimizer] Image size OK (${sizeInMB.toFixed(2)}MB), no optimization needed`
      );
      return base64Image;
    }

    console.log(
      `[imageOptimizer] Image too large (${sizeInMB.toFixed(2)}MB), optimizing...`
    );

    // Get image data
    const { data: imageBytes, mimeType } = await getImageInfo(base64Image);

    /**
     * PRODUCTION IMPLEMENTATION OPTIONS:
     *
     * Option 1: Use Deno Image Libraries
     * - imagescript: https://deno.land/x/imagescript
     * - canvas: https://deno.land/x/canvas
     *
     * Option 2: Use External Image API
     * - imgix, Cloudinary, etc.
     *
     * Option 3: Use WebAssembly Image Processor
     * - squoosh/codecs
     *
     * For now, we'll implement a simple quality reduction approach
     * by re-encoding at lower quality using canvas (if available)
     */

    // Simple approach: Calculate optimal compression ratio
    const compressionRatio = targetSizeMB / sizeInMB;
    const qualityFactor = Math.max(0.5, Math.min(0.95, compressionRatio));

    console.log(
      `[imageOptimizer] Applying quality factor: ${(qualityFactor * 100).toFixed(0)}%`
    );

    // For now, return original with a warning
    // In production, implement actual compression here
    console.warn(
      '[imageOptimizer] ⚠️ Image compression not fully implemented. Using original image.'
    );
    console.warn(
      `[imageOptimizer] 💡 To implement: Use imagescript or canvas API for resizing`
    );

    return base64Image;
  } catch (err) {
    console.error('[imageOptimizer] Optimization failed:', err);
    // Fallback to original
    return base64Image;
  }
}

/**
 * Validate image data
 */
export function validateImageData(base64Image: string): {
  valid: boolean;
  error?: string;
  size?: number;
} {
  try {
    if (!base64Image || typeof base64Image !== 'string') {
      return { valid: false, error: 'Invalid image data: empty or not a string' };
    }

    // Remove data URL prefix if present
    const base64Clean = base64Image.replace(/^data:image\/\w+;base64,/, '');

    // Check if it's valid base64
    if (!/^[A-Za-z0-9+/=]+$/.test(base64Clean)) {
      return { valid: false, error: 'Invalid base64 encoding' };
    }

    // Calculate size
    const sizeInBytes = (base64Clean.length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    // Check reasonable size limits (max 10MB)
    if (sizeInMB > 10) {
      return {
        valid: false,
        error: `Image too large: ${sizeInMB.toFixed(2)}MB (max 10MB)`,
        size: sizeInMB,
      };
    }

    return { valid: true, size: sizeInMB };
  } catch (err) {
    return { valid: false, error: `Validation error: ${err}` };
  }
}
