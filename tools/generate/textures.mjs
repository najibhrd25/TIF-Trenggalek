// Pure Node.js procedural PNG texture generator for the 2.5m x 2.5m Trenggalek Booth.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUT = path.resolve(import.meta.dirname, '../../public/textures');

// ---- Minimal PNG encoder ----
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function writePNG(relPath, w, h, rgba) {
  const full = path.join(OUT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(full, png);
}

// ---- Canvas helpers ----
function makeCanvas(w, h, r = 0, g = 0, b = 0, a = 255) {
  const buf = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = r; buf[i * 4 + 1] = g; buf[i * 4 + 2] = b; buf[i * 4 + 3] = a;
  }
  return { w, h, buf };
}
function setPx(c, x, y, r, g, b, a = 255) {
  x = x | 0; y = y | 0;
  if (x < 0 || y < 0 || x >= c.w || y >= c.h) return;
  const i = (y * c.w + x) * 4;
  if (a === 255) {
    c.buf[i] = r; c.buf[i + 1] = g; c.buf[i + 2] = b; c.buf[i + 3] = 255;
  } else {
    const t = a / 255, inv = 1 - t;
    c.buf[i] = (c.buf[i] * inv + r * t) | 0;
    c.buf[i + 1] = (c.buf[i + 1] * inv + g * t) | 0;
    c.buf[i + 2] = (c.buf[i + 2] * inv + b * t) | 0;
    c.buf[i + 3] = 255;
  }
}
function fillRect(c, x0, y0, w, h, r, g, b, a = 255) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(c.h, (y0 + h) | 0); y++) {
    for (let x = Math.max(0, x0 | 0); x < Math.min(c.w, (x0 + w) | 0); x++) setPx(c, x, y, r, g, b, a);
  }
}
function fillCircle(c, cx, cy, rad, r, g, b, a = 255) {
  const r2 = rad * rad;
  for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
    for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) setPx(c, x, y, r, g, b, a);
    }
  }
}
function hash(x, y, seed = 1) {
  let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

// Crisp 5x7 bitmap font (uppercase + digits + basic symbols)
const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '#': ['01010', '11111', '01010', '01010', '11111', '01010', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};
function drawText(c, text, x, y, scale, r, g, b, center = false) {
  const s = text.toUpperCase();
  const totalW = s.length * 6 * scale - scale;
  let ox = center ? (x - totalW / 2) : x;
  for (const ch of s) {
    const glyph = FONT[ch] || FONT[' '];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row][col] === '1') fillRect(c, ox + col * scale, y + row * scale, scale, scale, r, g, b);
      }
    }
    ox += 6 * scale;
  }
}

// 1. Hall floor (tile grid)
{
  const c = makeCanvas(256, 256, 224, 220, 212);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const n = (hash(x, y) - 0.5) * 8;
      const grout = (x % 64 < 2 || y % 64 < 2) ? -18 : 0;
      setPx(c, x, y, 224 + n + grout, 220 + n + grout, 212 + n + grout);
    }
  }
  writePNG('booth/hall_floor.png', c.w, c.h, c.buf);
}

// 2. Artificial green grass turf
{
  const c = makeCanvas(256, 256, 56, 128, 42);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const n1 = hash(x, y, 2);
      const n2 = hash((x / 3) | 0, (y / 3) | 0, 5);
      const r = 44 + n1 * 28 + n2 * 14;
      const g = 115 + n1 * 42 + n2 * 22;
      const b = 34 + n1 * 18;
      setPx(c, x, y, r, g, b);
    }
  }
  writePNG('booth/rumput.png', c.w, c.h, c.buf);
}

// 3. Panorama Pantai Kebo Trenggalek (512x384)
{
  const w = 512, h = 384;
  const c = makeCanvas(w, h, 140, 195, 235);
  // Sky gradient + soft clouds
  for (let y = 0; y < 170; y++) {
    const t = y / 170;
    const r = 115 + t * 85, g = 175 + t * 55, b = 230 + t * 20;
    fillRect(c, 0, y, w, 1, r, g, b);
  }
  for (let i = 0; i < 8; i++) {
    fillCircle(c, 50 + i * 65, 55 + (i % 3) * 18, 28, 250, 252, 255, 110);
    fillCircle(c, 72 + i * 65, 60 + (i % 3) * 18, 22, 250, 252, 255, 110);
  }
  // Distant coastal hills
  for (let x = 0; x < w; x++) {
    const hillY = 128 - Math.sin(x * 0.015) * 26 - Math.cos(x * 0.032) * 12;
    for (let y = hillY | 0; y < 178; y++) {
      const shade = 1 - (y - hillY) * 0.004;
      setPx(c, x, y, (46 * shade) | 0, (108 * shade) | 0, (68 * shade) | 0);
    }
  }
  // Sea / bay
  for (let y = 166; y < 226; y++) {
    const t = (y - 166) / 60;
    fillRect(c, 0, y, w, 1, 32 + t * 40, 128 + t * 45, 168 + t * 30);
  }
  // Sandy beach arc
  for (let x = 0; x < w; x++) {
    const beachTop = 210 + Math.sin(x * 0.012 + 0.5) * 16;
    for (let y = beachTop | 0; y < (beachTop + 18) | 0; y++) setPx(c, x, y, 222, 202, 162);
  }
  // Green savanna meadow
  for (let y = 224; y < h; y++) {
    const t = (y - 224) / (h - 224);
    for (let x = 0; x < w; x++) {
      const n = (hash(x, y, 9) - 0.5) * 16;
      setPx(c, x, y, 62 + t * 14 + n, 134 - t * 18 + n, 46 + n);
    }
  }
  // Grazing water buffaloes (kerbau) silhouettes on the savanna
  const drawKerbau = (bx, by, sc, flip = 1) => {
    fillRect(c, bx - 14 * sc, by - 9 * sc, 28 * sc, 14 * sc, 52, 48, 46); // body
    fillCircle(c, bx + 15 * sc * flip, by - 5 * sc, 6 * sc, 45, 42, 40); // head
    fillRect(c, bx - 11 * sc, by + 5 * sc, 4 * sc, 9 * sc, 42, 38, 36); // legs
    fillRect(c, bx - 4 * sc, by + 5 * sc, 4 * sc, 9 * sc, 42, 38, 36);
    fillRect(c, bx + 5 * sc, by + 5 * sc, 4 * sc, 9 * sc, 42, 38, 36);
    fillRect(c, bx + 10 * sc, by + 5 * sc, 4 * sc, 9 * sc, 42, 38, 36);
  };
  drawKerbau(110, 278, 1.1, 1);
  drawKerbau(185, 290, 1.35, -1);
  drawKerbau(295, 272, 0.9, 1);
  drawKerbau(390, 286, 1.2, -1);
  writePNG('booth/panorama_pantai_kebo.png', w, h, c.buf);
}

// 3b. Panorama Goa Lowo Trenggalek (512x384) for instant theme switching
{
  const w = 512, h = 384;
  const c = makeCanvas(w, h, 26, 22, 24);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - w / 2) / (w / 2);
      const dy = (y - h * 0.55) / (h * 0.55);
      const glow = Math.max(0, 1 - Math.hypot(dx, dy));
      const n = (hash(x, y, 17) - 0.5) * 14;
      setPx(c, x, y, 24 + glow * 110 + n, 20 + glow * 72 + n, 26 + glow * 32 + n);
    }
  }
  for (let y = 250; y < h; y++) {
    const t = (y - 250) / (h - 250);
    for (let x = 0; x < w; x++) {
      const river = Math.abs(x - (256 + Math.sin(y * 0.04) * 35)) < 48;
      const n = (hash(x, y, 31) - 0.5) * 12;
      if (river) setPx(c, x, y, 32 + t * 20 + n, 76 + t * 30 + n, 92 + t * 35 + n);
      else setPx(c, x, y, 52 + t * 18 + n, 44 + t * 12 + n, 38 + n);
    }
  }
  for (let i = 0; i < 18; i++) {
    const sx = 18 + i * 28 + (hash(i, 1) * 12);
    const len = 55 + hash(i, 2) * 95;
    const baseW = 10 + hash(i, 3) * 12;
    for (let y = 0; y < len; y++) {
      const hw = baseW * (1 - y / len);
      fillRect(c, sx - hw, y, hw * 2, 1, 58, 48, 42);
    }
  }
  for (let i = 0; i < 10; i++) {
    const side = i < 5 ? i * 32 + 12 : w - 16 - (i - 5) * 32;
    const len = 45 + hash(i, 6) * 85;
    const baseW = 12 + hash(i, 7) * 12;
    for (let y = 0; y < len; y++) {
      const hw = baseW * (1 - y / len);
      fillRect(c, side - hw, 265 - y, hw * 2, 1, 68, 56, 46);
    }
  }
  const drawBat = (bx, by, sc) => {
    fillCircle(c, bx, by, 4 * sc, 14, 12, 16);
    for (const s of [-1, 1]) fillRect(c, bx + (s > 0 ? 3 * sc : -18 * sc), by - 4 * sc, 15 * sc, 5 * sc, 16, 14, 18);
  };
  drawBat(160, 120, 1.1);
  drawBat(235, 95, 0.9);
  drawBat(325, 132, 1.25);
  drawBat(280, 165, 0.8);
  writePNG('booth/panorama_goa_lowo.png', w, h, c.buf);
}

// 4. Fascia Header: TRENGGALEK INNOVATION FESTIVAL 2026 - PASAR PON TRENGGALEK
{
  const w = 1024, h = 256;
  const c = makeCanvas(w, h, 34, 38, 42);
  for (let y = 0; y < 192; y++) {
    const shade = 28 + Math.sin((y / 192) * Math.PI) * 18;
    fillRect(c, 0, y, w, 1, shade, shade + 4, shade + 8);
  }
  fillRect(c, 0, 192, w, 64, 152, 92, 56);
  fillRect(c, 0, 190, w, 3, 224, 182, 96);

  // Kabupaten Trenggalek crest emblem on left
  fillRect(c, 58, 22, 92, 114, 240, 240, 235);
  fillRect(c, 64, 28, 80, 102, 22, 110, 72);
  fillCircle(c, 104, 72, 28, 235, 196, 70);
  fillCircle(c, 104, 72, 16, 30, 130, 80);
  drawText(c, 'KABUPATEN', 104, 144, 2, 220, 225, 230, true);
  drawText(c, 'TRENGGALEK', 104, 162, 2, 220, 225, 230, true);

  drawText(c, 'DISPARBUD', 560, 24, 11, 236, 186, 68, true);
  drawText(c, 'KABUPATEN TRENGGALEK', 560, 122, 4, 248, 248, 248, true);
  drawText(c, 'TIF PASAR PON - 18-19 DESEMBER 2026', 512, 206, 4, 255, 245, 230, true);
  writePNG('booth/fascia_trenggalek.png', w, h, c.buf);
}

// 5. SI-EKA & Peta Budaya Trenggalek QR Sign
{
  const w = 256, h = 320;
  const c = makeCanvas(w, h, 248, 246, 240);
  // Top wooden header plaque
  fillRect(c, 8, 8, w - 16, 76, 138, 92, 54);
  fillRect(c, 14, 14, w - 28, 64, 158, 108, 64);
  drawText(c, 'SI-EKA', 128, 22, 4, 255, 248, 232, true);
  drawText(c, 'PETA BUDAYA', 128, 54, 2, 255, 240, 210, true);

  // Dark border around QR code
  fillRect(c, 28, 96, 200, 200, 35, 35, 35);
  fillRect(c, 36, 104, 184, 184, 252, 252, 252);
  // Deterministic QR pattern
  const cell = 8;
  for (let gy = 0; gy < 21; gy++) {
    for (let gx = 0; gx < 21; gx++) {
      const finder =
        (gx < 7 && gy < 7) || (gx >= 14 && gy < 7) || (gx < 7 && gy >= 14);
      let dark = false;
      if (finder) {
        const lx = gx >= 14 ? gx - 14 : gx, ly = gy >= 14 ? gy - 14 : gy;
        dark = lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
      } else {
        dark = hash(gx, gy, 42) > 0.48;
      }
      if (dark) fillRect(c, 44 + gx * cell, 112 + gy * cell, cell, cell, 20, 20, 20);
    }
  }
  writePNG('booth/si_eka_qr.png', w, h, c.buf);
}

// 6. Trenggalek Ekraf wooden sign
{
  const w = 256, h = 96;
  const c = makeCanvas(w, h, 142, 96, 56);
  fillRect(c, 8, 8, w - 16, h - 16, 162, 112, 68);
  drawText(c, 'TRENGGALEK', 128, 20, 3, 255, 248, 232, true);
  drawText(c, 'EKRAF', 128, 52, 4, 255, 240, 205, true);
  writePNG('booth/tanda_ekraf.png', w, h, c.buf);
}

// 7. Rustic wood grain
{
  const c = makeCanvas(256, 256, 128, 86, 52);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const grain = Math.sin(x * 0.22 + Math.sin(y * 0.05) * 3) * 14 + (hash(x, y, 7) - 0.5) * 10;
      const plank = (x % 64 < 2) ? -25 : 0;
      setPx(c, x, y, 126 + grain + plank, 84 + grain * 0.7 + plank, 50 + grain * 0.5 + plank);
    }
  }
  writePNG('wayang/kayu_rustic.png', c.w, c.h, c.buf);
}

// 8. Wayang Digital interactive screen
{
  const w = 384, h = 256;
  const c = makeCanvas(w, h, 248, 238, 212);
  // Warm backlit radial glow
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2));
      const v = Math.max(0.75, 1 - d * 0.25);
      setPx(c, x, y, (252 * v) | 0, (238 * v) | 0, (200 * v) | 0);
    }
  }
  // Top bar
  fillRect(c, 0, 0, w, 34, 72, 46, 28);
  drawText(c, 'WAYANG DIGITAL', w / 2, 8, 3, 245, 205, 110, true);
  // Two Wayang puppet silhouettes
  const drawWayang = (wx, wy, flip) => {
    fillCircle(c, wx, wy - 48, 16, 48, 32, 22); // head/crown
    fillRect(c, wx - 6, wy - 76, 12, 20, 48, 32, 22); // crown peak
    fillRect(c, wx - 16, wy - 28, 32, 58, 56, 38, 24); // torso
    fillRect(c, wx - 22, wy + 28, 44, 34, 42, 28, 18); // kain
    fillRect(c, wx + 16 * flip, wy - 18, 36 * flip, 7, 48, 32, 22); // arm
    fillRect(c, wx - 2, wy + 60, 4, 36, 30, 20, 14); // stick
  };
  drawWayang(125, 152, 1);
  drawWayang(260, 152, -1);
  writePNG('wayang/wayang_screen.png', w, h, c.buf);
}

// 9. Wayang Digital sign
{
  const w = 256, h = 96;
  const c = makeCanvas(w, h, 110, 74, 44);
  fillRect(c, 6, 6, w - 12, h - 12, 132, 90, 54);
  drawText(c, 'WAYANG', 128, 18, 4, 250, 240, 215, true);
  drawText(c, 'DIGITAL', 128, 54, 4, 250, 240, 215, true);
  writePNG('wayang/wayang_sign.png', w, h, c.buf);
}

// 10. Canvas teepee fabric
{
  const c = makeCanvas(256, 256, 232, 218, 188);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const weave = ((x % 4 === 0) ? 4 : 0) + ((y % 4 === 0) ? 4 : 0) + (hash(x, y, 11) - 0.5) * 8;
      setPx(c, x, y, 228 + weave, 214 + weave, 184 + weave);
    }
  }
  writePNG('camping/kanvas_teepee.png', c.w, c.h, c.buf);
}

// 11. Pine crate wood
{
  const c = makeCanvas(256, 256, 178, 134, 86);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const grain = Math.sin(y * 0.25 + Math.sin(x * 0.04) * 2) * 10 + (hash(x, y, 15) - 0.5) * 8;
      setPx(c, x, y, 176 + grain, 132 + grain * 0.8, 84 + grain * 0.6);
    }
  }
  writePNG('display/peti_kayu.png', c.w, c.h, c.buf);
}

// 12. Batik Trenggalek motif
{
  const c = makeCanvas(256, 256, 68, 40, 24);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const gx = (x % 32) - 16, gy = (y % 32) - 16;
      const d = Math.hypot(gx, gy);
      const ring = Math.abs(d - 10) < 2.2 || (Math.abs(gx) + Math.abs(gy)) < 5;
      const dot = ((x + 16) % 32 === 0 && (y + 16) % 32 === 0);
      if (ring || dot) setPx(c, x, y, 218, 178, 112);
      else setPx(c, x, y, 64 + (hash(x, y) * 10) | 0, 38, 22);
    }
  }
  writePNG('display/batik_trenggalek.png', c.w, c.h, c.buf);
}

// 13. Snack UMKM packaging
{
  const c = makeCanvas(128, 128, 232, 178, 62);
  fillRect(c, 0, 38, 128, 52, 168, 52, 36);
  drawText(c, 'EKRAF', 64, 48, 3, 255, 240, 200, true);
  drawText(c, 'SNACK', 64, 70, 2, 255, 225, 140, true);
  writePNG('display/snack_umkm.png', c.w, c.h, c.buf);
}

// 14. Instagram Smart Check-In frame
{
  const w = 512, h = 128;
  const c = makeCanvas(w, h, 250, 250, 250);
  // Top Instagram gradient bar
  for (let x = 0; x < w; x++) {
    const t = x / w;
    const r = 130 + Math.sin(t * Math.PI) * 115;
    const g = 55 + t * 85;
    const b = 180 - t * 90;
    fillRect(c, x, 0, 1, 68, r, g, b);
  }
  drawText(c, 'INSTAGRAM', 256, 18, 5, 255, 255, 255, true);
  // White profile strip below
  fillCircle(c, 42, 98, 16, 210, 75, 130);
  drawText(c, 'SMART CHECK-IN', 72, 88, 3, 45, 45, 50, false);
  writePNG('display/ig_frame.png', w, h, c.buf);
}

// 15. Enclosed booth side wall panel
{
  const c = makeCanvas(256, 256, 236, 230, 218);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const slat = (x % 32 < 2) ? -14 : 0;
      const n = (hash(x, y, 21) - 0.5) * 6;
      setPx(c, x, y, 232 + slat + n, 224 + slat + n, 210 + slat + n);
    }
  }
  writePNG('booth/dinding_booth.png', c.w, c.h, c.buf);
}

// 16. Laptop main screen (SI-EKA / Smart Heritage dashboard)
{
  const w = 256, h = 160;
  const c = makeCanvas(w, h, 24, 38, 62);
  fillRect(c, 0, 0, w, 26, 16, 86, 148);
  drawText(c, 'TRENGGALEK HUB', 128, 7, 2, 245, 248, 255, true);
  fillRect(c, 16, 40, 100, 96, 36, 56, 88);
  fillRect(c, 130, 40, 110, 44, 42, 130, 108);
  fillRect(c, 130, 92, 110, 44, 198, 128, 48);
  drawText(c, 'DASHBOARD', 66, 80, 2, 210, 230, 255, true);
  writePNG('display/laptop_screen.png', w, h, c.buf);
}

// 17. Extended Monitor screen (extended from laptop)
{
  const w = 384, h = 216;
  const c = makeCanvas(w, h, 18, 28, 44);
  fillRect(c, 0, 0, w, 32, 28, 98, 72);
  drawText(c, 'EXTEND DISPLAY - PETA WISATA', 192, 9, 2, 255, 248, 220, true);
  fillRect(c, 20, 48, 210, 148, 46, 118, 86);
  fillCircle(c, 125, 122, 42, 64, 168, 208);
  fillRect(c, 244, 48, 120, 68, 38, 54, 78);
  fillRect(c, 244, 128, 120, 68, 38, 54, 78);
  drawText(c, 'PANTAI KEBO', 125, 116, 2, 255, 255, 255, true);
  drawText(c, 'DATA', 304, 76, 2, 210, 230, 255, true);
  drawText(c, 'GALERI', 304, 156, 2, 255, 220, 160, true);
  writePNG('display/monitor_extend.png', w, h, c.buf);
}

// 18. HSF (Giant Smartphone Showcase)
{
  const w = 256, h = 448;
  const c = makeCanvas(w, h, 245, 247, 250);
  fillRect(c, 0, 0, w, 64, 22, 108, 74);
  drawText(c, 'HSF INOVASI', 128, 14, 3, 255, 242, 180, true);
  drawText(c, 'TRENGGALEK', 128, 42, 2, 240, 255, 245, true);
  const cards = [
    [76, 36, 120, 180, 'SI-EKA'],
    [156, 196, 112, 46, 'WAYANG'],
    [236, 52, 132, 92, 'EKRAF'],
    [316, 124, 78, 156, 'WISATA'],
  ];
  for (const [cy, r, g, b, label] of cards) {
    fillRect(c, 20, cy, w - 40, 66, r, g, b);
    drawText(c, label, 128, cy + 24, 3, 255, 255, 255, true);
  }
  fillRect(c, 48, 404, 160, 28, 34, 38, 44);
  drawText(c, 'SENTUH MENU', 128, 412, 2, 255, 255, 255, true);
  writePNG('display/hsf_inovasi.png', w, h, c.buf);
}

// 19. Photobooth Online laptop screen
{
  const w = 256, h = 160;
  const c = makeCanvas(w, h, 42, 24, 48);
  fillRect(c, 0, 0, w, 28, 198, 58, 118);
  drawText(c, 'PHOTOBOOTH ONLINE', 128, 8, 2, 255, 255, 255, true);
  fillRect(c, 24, 38, 208, 84, 232, 236, 245);
  fillCircle(c, 128, 80, 24, 180, 195, 215);
  fillRect(c, 72, 130, 112, 22, 220, 72, 132);
  drawText(c, 'AMBIL FOTO', 128, 135, 2, 255, 255, 255, true);
  writePNG('display/photobooth_online.png', w, h, c.buf);
}

// 20. Clean Welcoming booth front sign ("WELCOME")
{
  const w = 384, h = 144;
  const c = makeCanvas(w, h, 20, 56, 40);
  fillRect(c, 12, 12, w - 24, 4, 236, 186, 68);
  fillRect(c, 12, h - 16, w - 24, 4, 236, 186, 68);
  drawText(c, 'WELCOME', 192, 44, 8, 248, 220, 130, true);
  writePNG('booth/welcoming_sign.png', w, h, c.buf);
}

// 21. Duta Wisata Selempang (black sash with gold borders, crest & gold lettering)
{
  const w = 128, h = 512;
  const c = makeCanvas(w, h, 20, 20, 24);
  // Gold embroidered borders on left and right edges
  fillRect(c, 0, 0, 12, h, 234, 179, 8);
  fillRect(c, w - 12, 0, 12, h, 234, 179, 8);
  // Green Kabupaten crest near top chest
  fillRect(c, 36, 95, 56, 62, 22, 128, 72);
  fillCircle(c, 64, 124, 18, 234, 179, 8);
  // Gold lettering bands down the sash
  drawText(c, 'DUTA', 64, 190, 3, 244, 198, 42, true);
  drawText(c, 'WISATA', 64, 230, 2, 244, 198, 42, true);
  drawText(c, 'TRG', 64, 275, 4, 250, 212, 72, true);
  drawText(c, '2026', 64, 325, 3, 244, 198, 42, true);
  // Gold tassel fringe at bottom
  for (let x = 14; x < w - 14; x += 6) fillRect(c, x, h - 26, 3, 26, 234, 179, 8);
  writePNG('display/selempang.png', w, h, c.buf);
}

// 22. 3 Transparent-alpha Wayang Kulit puppets with gold prada & carved tatahan holes
for (const [idx, primary, accent] of [
  [1, [186, 136, 44], [38, 26, 18]],
  [2, [212, 162, 58], [132, 34, 28]],
  [3, [158, 114, 38], [28, 78, 56]],
]) {
  const w = 192, h = 320;
  const c = makeCanvas(w, h, 0, 0, 0, 0); // fully transparent background!
  const cx = w / 2;

  // Gapit (central bamboo/horn handle stick)
  fillRect(c, cx - 3, 200, 6, 116, 86, 56, 28, 255);

  // Ornate pointed Makuta (crown)
  for (let y = 26; y < 74; y++) {
    const hw = 4 + ((y - 26) / 48) * 20;
    fillRect(c, cx - hw, y, hw * 2, 1, primary[0], primary[1], primary[2], 255);
  }
  // Head & sharp Wayang profile nose
  fillCircle(c, cx, 88, 22, primary[0], primary[1], primary[2], 255);
  fillRect(c, cx + 14, 84, 18, 6, primary[0], primary[1], primary[2], 255);
  fillCircle(c, cx + 6, 84, 4, accent[0], accent[1], accent[2], 255);

  // Shoulder & chest (prada gold + accent motif)
  for (let y = 110; y < 176; y++) {
    const hw = 30 - ((y - 110) / 66) * 10;
    fillRect(c, cx - hw, y, hw * 2, 1, accent[0], accent[1], accent[2], 255);
    fillRect(c, cx - hw + 5, y, (hw - 5) * 2, 1, primary[0], primary[1], primary[2], 255);
  }

  // Carved tatahan perforation holes (alpha=0) so light shines through!
  for (const [hx, hy, hr] of [[cx - 10, 128, 4], [cx + 10, 128, 4], [cx, 146, 5], [cx - 12, 198, 4], [cx + 12, 198, 4]]) {
    for (let y = hy - hr; y <= hy + hr; y++) {
      for (let x = hx - hr; x <= hx + hr; x++) {
        if ((x - hx) ** 2 + (y - hy) ** 2 <= hr * hr) {
          const i = (y * w + x) * 4;
          c.buf[i + 3] = 0; // transparent cutout hole
        }
      }
    }
  }

  // Flowing Kain / Dodot skirt with serrated hem
  for (let y = 176; y < 248; y++) {
    const hw = 20 + ((y - 176) / 72) * 24;
    fillRect(c, cx - hw, y, hw * 2, 1, accent[0], accent[1], accent[2], 255);
    if (y % 10 < 3) fillRect(c, cx - hw + 4, y, (hw - 4) * 2, 1, primary[0], primary[1], primary[2], 255);
  }

  // Outstretched jointed Wayang arms + tuding sticks
  const armOffset = idx === 2 ? -10 : 0;
  fillRect(c, 26, 122 + armOffset, 42, 8, primary[0], primary[1], primary[2], 255);
  fillRect(c, 22, 122 + armOffset, 7, 68, primary[0], primary[1], primary[2], 255);
  fillRect(c, 24, 190 + armOffset, 3, 76, 86, 56, 28, 255); // tuding L

  fillRect(c, w - 68, 122 - armOffset, 42, 8, primary[0], primary[1], primary[2], 255);
  fillRect(c, w - 29, 122 - armOffset, 7, 68, primary[0], primary[1], primary[2], 255);
  fillRect(c, w - 27, 190 - armOffset, 3, 76, 86, 56, 28, 255); // tuding R

  writePNG(`display/wayang_prop_${idx}.png`, w, h, c.buf);
}

// 24. Round Traffic Signs: MASUK (Green) & KELUAR (Red)
for (const [file, bg, label, arrowUp] of [
  ['booth/rambu_masuk.png', [22, 148, 74], 'MASUK', true],
  ['booth/rambu_keluar.png', [214, 48, 48], 'KELUAR', false],
]) {
  const s = 256;
  const c = makeCanvas(s, s, 0, 0, 0, 0);
  const cx = s / 2, cy = s / 2;
  fillCircle(c, cx, cy, 124, 248, 248, 248, 255); // outer white rim
  fillCircle(c, cx, cy, 114, bg[0], bg[1], bg[2], 255); // colored sign face
  // Crisp arrow icon
  fillRect(c, cx - 10, 66, 20, 72, 255, 255, 255, 255);
  for (let i = 0; i < 36; i++) {
    const y = arrowUp ? (42 + i) : (160 - i);
    fillRect(c, cx - i, y, i * 2, 2, 255, 255, 255, 255);
  }
  drawText(c, label, cx, 178, 5, 255, 255, 255, true);
  writePNG(file, s, s, c.buf);
}

// 23. Colorful 8-slice Prize Spinwheel
{
  const s = 256;
  const c = makeCanvas(s, s, 255, 255, 255);
  const cx = s / 2, cy = s / 2, rMax = 122;
  const colors = [
    [239, 68, 68],   // red
    [245, 158, 11],  // amber
    [34, 197, 94],   // green
    [59, 130, 246],  // blue
    [168, 85, 247],  // purple
    [236, 72, 153],  // pink
    [20, 184, 166],  // teal
    [234, 179, 8],   // yellow
  ];
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d <= rMax) {
        if (d > rMax - 8) {
          setPx(c, x, y, 30, 34, 42); // outer rim
        } else if (d < 20) {
          setPx(c, x, y, 250, 204, 21); // center hub
        } else {
          const ang = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2);
          const idx = Math.min(7, Math.floor(ang * 8));
          const [r, g, b] = colors[idx];
          setPx(c, x, y, r, g, b);
        }
      }
    }
  }
  writePNG('display/spinwheel.png', s, s, c.buf);
}

console.log('Generated all procedural textures in public/textures/');
