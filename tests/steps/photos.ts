// Photos from the phone, for the steps that pick them (notes.steps.ts, gallery.steps.ts): PNG files larger than
// the app keeps (2400 × 1800), so resizing shows, each of its own colour so one can be told from another.
import { deflateSync } from 'node:zlib';

export const PHOTO_WIDTH = 2400;
export const PHOTO_HEIGHT = 1800;

/** The colour of the `n`-th photo picked (from 0). */
export const photoColour = (n: number): [number, number, number] => [178, (58 + n * 30) % 256, 91];

/** The `n`-th photo from the phone (from 0), as the browser's file chooser takes it. */
export const photoFile = (n: number) => ({
  name: `IMG_${n + 1}.png`, mimeType: 'image/png', buffer: png(PHOTO_WIDTH, PHOTO_HEIGHT, photoColour(n)),
});

/** A plain PNG of one colour, made here so tests need no image files. */
function png(width: number, height: number, [r, g, b]: [number, number, number]): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (bytes: Buffer) => {
    let c = 0xffffffff;
    for (const byte of bytes) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.alloc(1 + width * 3);
  for (let x = 0; x < width; x++) row.set([r, g, b], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}
