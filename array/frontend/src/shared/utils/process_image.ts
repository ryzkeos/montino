export class UserError extends Error {}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SOURCE_BYTES = 5 * 1024 * 1024;
const OUTPUT_SIZE = 256;

export function process_avatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      reject(new UserError('Use A JPG, PNG Or WebP Image'));
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      reject(new UserError('Image Is Too Large. Use One Under 5 MB'));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const context = canvas.getContext('2d');
      if (!context || side === 0) {
        reject(new UserError('This Image Cannot Be Read'));
        return;
      }
      const source_x = (image.naturalWidth - side) / 2;
      const source_y = (image.naturalHeight - side) / 2;
      context.drawImage(image, source_x, source_y, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new UserError('This Image Cannot Be Read'));
    };
    image.src = url;
  });
}
