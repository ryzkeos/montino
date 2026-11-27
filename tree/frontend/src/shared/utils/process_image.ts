import { UserError } from "./user_error";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_SOURCE_BYTES = 5 * 1024 * 1024;
const OUTPUT_SIZE = 256;

export const process_avatar = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!ALLOWED.includes(file.type)) {
      reject(new UserError("Use a JPG, PNG, or WebP image."));
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      reject(new UserError("Image is too large. Use one under 5 MB."));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const context = canvas.getContext("2d");
      if (!context || side === 0) {
        reject(new UserError("This image cannot be read."));
        return;
      }
      const sx = (image.naturalWidth - side) / 2;
      const sy = (image.naturalHeight - side) / 2;
      context.drawImage(image, sx, sy, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new UserError("This image cannot be read."));
    };
    image.src = url;
  });
