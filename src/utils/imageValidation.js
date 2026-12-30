export const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/avif',
];

export const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.avif'];

export const MAX_IMAGE_BYTES = 1024 * 1024; // 1 MB
export const ASPECT_RATIO_TOLERANCE = 0.05; // ±5% de tolerancia segura en proporción
export const MIN_SCALE_FACTOR = 0.95; // Resolución mínima del 95% de la medida recomendada

/**
 * Validación unificada de carga de imagen (regla acordada en UX/UI):
 * - Formatos permitidos: PNG, JPG, WebP, AVIF
 * - Peso máximo: 1 MB
 * - Proporción segura: ±5% de reqWidth×reqHeight + resolución mínima ≥95%
 * - Mensaje general único y claro (sin vista previa al fallar).
 */
export function getGeneralImageError() {
  return 'Archivo no válido. Verifica formato, peso o medida.';
}

export async function validateImageFile(file, reqWidth, reqHeight) {
  const generalError = getGeneralImageError(reqWidth, reqHeight);

  if (!file) {
    return { valid: false, error: generalError, reason: 'empty' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const extOk = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const mimeOk = ALLOWED_MIME_TYPES.includes(file.type);

  if (!mimeOk && !extOk) {
    return {
      valid: false,
      error: generalError,
      reason: 'format',
    };
  }

  const sizeExceeded = file.size > MAX_IMAGE_BYTES;

  // Leer dimensiones reales del archivo localmente en el navegador
  const dims = await readImageDimensions(file);
  if (!dims || !dims.width || !dims.height) {
    return {
      valid: false,
      error: generalError,
      reason: 'format',
    };
  }

  const targetRatio = reqWidth / reqHeight;
  const actualRatio = dims.width / dims.height;
  const ratioDiff = Math.abs(actualRatio - targetRatio) / targetRatio;
  const minWidth = Math.floor(reqWidth * MIN_SCALE_FACTOR);
  const minHeight = Math.floor(reqHeight * MIN_SCALE_FACTOR);

  const dimsInvalid =
    ratioDiff > ASPECT_RATIO_TOLERANCE ||
    dims.width < minWidth ||
    dims.height < minHeight;

  if (sizeExceeded || dimsInvalid) {
    return {
      valid: false,
      error: generalError,
      reason: sizeExceeded && dimsInvalid ? 'both' : sizeExceeded ? 'size' : 'dimensions',
      actual: { width: dims.width, height: dims.height, size: file.size },
    };
  }

  // Imagen válida → convertir a data URL para persistir en estado local
  const dataUrl = await fileToDataUrl(file);
  return {
    valid: true,
    dataUrl,
    fileName: file.name,
    width: dims.width,
    height: dims.height,
    sizeBytes: file.size,
  };
}

function readImageDimensions(file) {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const result = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(objectUrl);
      resolve(result);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Genera un PNG real en memoria con dimensiones exactas para pruebas rápidas en el prototipo
 */
export function generateValidCanvasImage(width, height, title, subtitle, c1 = '#6D28D9', c2 = '#DB2777') {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Decoración sutil
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(width * 0.78, height * 0.3, Math.min(width, height) * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const titleSize = Math.max(18, Math.round(Math.min(width, height) * 0.13));
  ctx.font = `800 ${titleSize}px Inter, Arial, sans-serif`;
  ctx.fillText(title, width / 2, height * 0.46);

  const subSize = Math.max(12, Math.round(titleSize * 0.48));
  ctx.font = `600 ${subSize}px Inter, Arial, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText(subtitle || `${width}×${height} px`, width / 2, height * 0.60);

  return canvas.toDataURL('image/png');
}
