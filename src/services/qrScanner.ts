/**
 * LinkShield AI — Client-Side QR Code Decoder Service
 * Decodes PNG, JPG, JPEG QR code images using jsQR on an off-screen HTML5 Canvas.
 * 
 * Safety Guarantee:
 * - Decodes purely on the client side without executing or auto-visiting the URL.
 * - Extracts raw text safely.
 * - Validates file types and sizes.
 */

import jsQR from 'jsqr';

export interface QRDecodeResult {
  success: boolean;
  rawText?: string;
  isHttpUrl?: boolean;
  error?: string;
  imageDimensions?: { width: number; height: number };
}

export async function decodeQrFromImageFile(file: File): Promise<QRDecodeResult> {
  // Validate MIME type
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  if (!validTypes.includes(file.type.toLowerCase())) {
    return {
      success: false,
      error: 'Invalid file format. Please upload a PNG, JPG, or JPEG image containing a QR code.',
    };
  }

  // Enforce reasonable size limit (10MB)
  if (file.size > 10 * 1024 * 1024) {
    return {
      success: false,
      error: 'File size exceeds 10MB limit. Please upload an optimized image.',
    };
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve({
            success: false,
            error: 'Canvas 2D context unavailable in current browser environment.',
          });
          return;
        }

        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });

        URL.revokeObjectURL(objectUrl);

        if (code && code.data && code.data.trim().length > 0) {
          const rawText = code.data.trim();
          const isHttp = /^https?:\/\//i.test(rawText);
          resolve({
            success: true,
            rawText,
            isHttpUrl: isHttp,
            imageDimensions: { width: canvas.width, height: canvas.height },
          });
        } else {
          resolve({
            success: false,
            error: 'No QR code pattern detected in this image. Please ensure the QR code is clearly visible, well-lit, and not cropped.',
            imageDimensions: { width: canvas.width, height: canvas.height },
          });
        }
      } catch (err: unknown) {
        URL.revokeObjectURL(objectUrl);
        const message = err instanceof Error ? err.message : 'Decoding failure';
        resolve({
          success: false,
          error: `Failed to process image matrix: ${message}`,
        });
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        success: false,
        error: 'Unable to load or parse image file. The file may be corrupted.',
      });
    };

    img.src = objectUrl;
  });
}
