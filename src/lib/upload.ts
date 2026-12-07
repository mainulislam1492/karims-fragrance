export const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
// Validates declared type, size, and the file's real magic bytes.
export async function checkImage(file: File, maxMb: number): Promise<string | null> {
  if (!EXT[file.type]) return 'Only JPG, PNG or WebP images are allowed.';
  if (file.size > maxMb * 1024 * 1024) return `Each image must be under ${maxMb} MB.`;
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const png = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const webp = b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45;
  return jpg || png || webp ? null : 'That file is not a valid image.';
}
