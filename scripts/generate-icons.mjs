import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crc]);
}

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = paint(x, y, size);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function paint(x, y, size) {
  const nx = x / size;
  const ny = y / size;
  const bg = [7, 9, 13, 255];
  const lime = [200, 255, 61, 255];
  const inRound = nx > 0.08 && nx < 0.92 && ny > 0.08 && ny < 0.92;
  if (!inRound) return bg;
  // dumbbell mark
  const cy = Math.abs(ny - 0.5);
  const bar = cy < 0.045 && nx > 0.28 && nx < 0.72;
  const leftPlate = nx > 0.16 && nx < 0.30 && cy < 0.18;
  const rightPlate = nx > 0.70 && nx < 0.84 && cy < 0.18;
  const leftInner = nx > 0.26 && nx < 0.34 && cy < 0.12;
  const rightInner = nx > 0.66 && nx < 0.74 && cy < 0.12;
  if (bar || leftPlate || rightPlate || leftInner || rightInner) return lime;
  return [16, 21, 28, 255];
}

mkdirSync("public/icons", { recursive: true });
for (const size of [180, 192, 512]) {
  writeFileSync(`public/icons/icon-${size}.png`, png(size, paint));
}
writeFileSync("public/apple-touch-icon.png", png(180, paint));
console.log("icons written");
