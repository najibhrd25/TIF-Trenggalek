// Generates wayang/tv_display.glb (wall-mounted TV) and wayang/hsf_kiosk.glb (Giant HP Showcase)
import path from 'node:path';
import { writeGLB } from '../lib/glb-writer.mjs';
import { MAT, anchor, boxFromMin, collider, group, merge, posterPlane } from '../lib/geom.mjs';

const OUT = path.resolve(import.meta.dirname, '../../parts/wayang');

// Slim wall-mounted TV display (0 floor space, origin at back wall mount y=0)
export function tvDisplay() {
  const bracket = boxFromMin('tv_bracket', MAT.metalHitam, -0.14, 0.14, 0, 0.14, 0.34, 0.03);
  const bezel = boxFromMin('tv_bezel', MAT.metalHitam, -0.36, 0, 0.03, 0.36, 0.48, 0.065);
  const rangka = merge('tv_rangka', [bracket, bezel]);

  const screen = posterPlane('tv_screen_front', MAT.wayangScreen, 0.68, 0.42, 0, 0.24, 0.067);
  const col = collider('tv_display', -0.36, 0, 0, 0.36, 0.48, 0.07);

  return group('tv_display', rangka, screen, col, anchor('anchor_base', 0, 0, 0));
}

// HSF / HPF: Giant vertical smartphone kiosk showcasing all innovations
export function hsfKiosk() {
  const frame = [];
  frame.push(boxFromMin('hsf_base', MAT.metalHitam, -0.20, 0, -0.14, 0.20, 0.04, 0.14));
  frame.push(boxFromMin('hsf_stand', MAT.metalHitam, -0.07, 0.04, -0.035, 0.07, 0.48, 0.035));
  frame.push(boxFromMin('hsf_body', MAT.metalHitam, -0.20, 0.48, -0.03, 0.20, 1.58, 0.03));
  const rangka = merge('hsf_rangka', frame);

  const screen = posterPlane('hsf_screen_front', MAT.hsfScreen, 0.35, 0.98, 0, 1.03, 0.032);
  const col = collider('hsf_kiosk', -0.20, 0, -0.14, 0.20, 1.58, 0.14);

  return group('hsf_kiosk', rangka, screen, col, anchor('anchor_base', 0, 0, 0));
}

writeGLB(path.join(OUT, 'tv_display.glb'), tvDisplay());
writeGLB(path.join(OUT, 'hsf_kiosk.glb'), hsfKiosk());
console.log('Generated parts/wayang/*.glb');
