// Floating 3D speech-bubble text notes above each booth zone.
import { CanvasTexture, Group, Sprite, SpriteMaterial, SRGBColorSpace } from 'three';

const ZONE_NOTES = [
  { title: 'Welcoming & Absensi', sub: 'Masuk Kanan • Keluar Kiri', pos: [0.05, 1.54, 1.06], accent: '#22c55e' },
  { title: 'HPF Inovasi', sub: 'Layar Vertikal Showcase', pos: [-1.18, 1.96, 1.15], accent: '#38bdf8' },
  { title: 'Wayang by Kang Attar', sub: '3 Wayang Kulit Properti Foto', pos: [-1.18, 2.02, -0.05], accent: '#eab308' },
  { title: 'Photobooth & Spinwheel', sub: 'Foto Online & Roda Hadiah', pos: [-1.18, 1.32, -0.05], accent: '#f472b6' },
  { title: 'List Inovasi', sub: 'Berjejer Laptop Demo', pos: [0, 1.48, -1.10], accent: '#60a5fa' },
  { title: 'List UMKM Lokal', sub: 'Batik, Snack & Welcoming Drink', pos: [1.18, 1.48, -0.05], accent: '#f59e0b' },
];

function makeBubbleTexture(title, sub, accent) {
  const w = 512, h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rounded speech bubble + pointer tail at bottom center
  const r = 24, pad = 10, boxH = 122;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 20, 28, 0.88)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(w - pad - r, pad);
  ctx.quadraticCurveTo(w - pad, pad, w - pad, pad + r);
  ctx.lineTo(w - pad, pad + boxH - r);
  ctx.quadraticCurveTo(w - pad, pad + boxH, w - pad - r, pad + boxH);
  ctx.lineTo(w / 2 + 16, pad + boxH);
  ctx.lineTo(w / 2, h - 8);
  ctx.lineTo(w / 2 - 16, pad + boxH);
  ctx.lineTo(pad + r, pad + boxH);
  ctx.quadraticCurveTo(pad, pad + boxH, pad, pad + boxH - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Accent dot
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(44, 52, 9, 0, Math.PI * 2);
  ctx.fill();

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 66, 52);

  // Subtitle
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '21px system-ui, -apple-system, sans-serif';
  ctx.fillText(sub, 36, 98);
  ctx.restore();

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makeZoneLabels() {
  const group = new Group();
  group.name = 'zone_notes';
  for (const z of ZONE_NOTES) {
    const tex = makeBubbleTexture(z.title, z.sub, z.accent);
    const mat = new SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new Sprite(mat);
    sprite.position.fromArray(z.pos);
    sprite.scale.set(0.88, 0.275, 1);
    sprite.renderOrder = 11;
    group.add(sprite);
  }
  return group;
}
