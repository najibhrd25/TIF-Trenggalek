// Generates people/kakang.glb, people/mbakyu.glb (standing front), people/kakang_duduk.glb, people/mbakyu_duduk.glb (seated)
import path from 'node:path';
import { Mesh, SphereGeometry, CylinderGeometry, TorusGeometry } from 'three';
import { writeGLB } from '../lib/glb-writer.mjs';
import { MAT, anchor, boxFromMin, collider, cylinder, group, merge, posterPlane } from '../lib/geom.mjs';

const OUT = path.resolve(import.meta.dirname, '../../parts/people');

function makeHead(partsSkin, partsDark, cx = 0, cy = 1.46, cz = 0) {
  const head = new Mesh(new SphereGeometry(0.115, 14, 12), MAT.kulitKartun);
  head.position.set(cx, cy, cz);
  partsSkin.push(head);

  const neck = cylinder('neck', MAT.kulitKartun, 0.04, 0.08, cx, cy - 0.12, cz, 8);
  partsSkin.push(neck);

  for (const sx of [-0.042, 0.042]) {
    const eye = new Mesh(new SphereGeometry(0.015, 8, 6), MAT.rambutHitam);
    eye.position.set(cx + sx, cy + 0.015, cz + 0.102);
    partsDark.push(eye);
  }
}

function makeSelempang(name, centerY, frontZ, backZ, dir = 1) {
  const front = posterPlane(`${name}_f`, MAT.selempangHitam, 0.115, 0.62, 0, centerY, frontZ);
  front.rotation.z = dir * -0.52;

  const back = posterPlane(`${name}_b`, MAT.selempangHitam, 0.115, 0.62, 0, centerY, backZ);
  back.rotation.y = Math.PI;
  back.rotation.z = dir * 0.52;

  const strap = boxFromMin(`${name}_s`, MAT.selempangEmas, -0.055, centerY + 0.23, backZ, 0.055, centerY + 0.255, frontZ);
  strap.position.x = dir * -0.11;

  const tail = posterPlane(`${name}_t`, MAT.selempangHitam, 0.11, 0.26, dir * 0.14, centerY - 0.30, frontZ + 0.005);
  tail.rotation.z = dir * -0.12;

  return [front, back, strap, tail];
}

// 1. Standing Kakang (in front right of stand, directing guests)
export function kakang() {
  const skin = [];
  const dark = [];
  makeHead(skin, dark, 0, 1.48, 0);

  const udengCap = new Mesh(new CylinderGeometry(0.12, 0.125, 0.085, 14), MAT.batik);
  udengCap.position.set(0, 1.545, -0.005);
  const udengBand = new Mesh(new TorusGeometry(0.116, 0.022, 8, 16), MAT.batik);
  udengBand.rotation.x = Math.PI / 2;
  udengBand.position.set(0, 1.515, 0);
  const batik = merge('kakang_batik', [udengCap, udengBand, cylinder('jarik', MAT.batik, 0.145, 0.72, 0, 0.44, 0, 12)]);

  dark.push(boxFromMin('shoe_l', MAT.rambutHitam, -0.10, 0, -0.04, -0.02, 0.07, 0.12));
  dark.push(boxFromMin('shoe_r', MAT.rambutHitam, 0.02, 0, -0.04, 0.10, 0.07, 0.12));

  const torso = boxFromMin('beskap_torso', MAT.beskapHitam, -0.15, 0.80, -0.09, 0.15, 1.32, 0.09);
  const collar = cylinder('beskap_collar', MAT.beskapHitam, 0.06, 0.05, 0, 1.34, 0, 10);
  const armL = boxFromMin('arm_l', MAT.beskapHitam, -0.22, 0.86, -0.04, -0.15, 1.28, 0.04);
  const handL = new Mesh(new SphereGeometry(0.036, 8, 6), MAT.kulitKartun);
  handL.position.set(-0.185, 0.83, 0);
  skin.push(handL);

  const armR = boxFromMin('arm_r', MAT.beskapHitam, -0.04, 0, -0.04, 0.04, 0.42, 0.04);
  armR.position.set(0.22, 1.24, 0.12);
  armR.rotation.x = -1.05;
  armR.rotation.z = -0.38;
  const handR = new Mesh(new SphereGeometry(0.038, 8, 6), MAT.kulitKartun);
  handR.position.set(0.30, 1.33, 0.30);
  skin.push(handR);

  const baju = merge('kakang_baju', [torso, collar, armL, armR]);
  const selempang = makeSelempang('sash_k', 1.07, 0.098, -0.098, 1);

  return group('kakang', merge('kakang_kulit', skin), batik, baju, merge('kakang_gelap', dark), ...selempang, collider('kakang', -0.22, 0, -0.15, 0.28, 1.62, 0.25), anchor('anchor_base', 0, 0, 0));
}

// 2. Standing Mbakyu (in front left of stand, welcoming & directing guests)
export function mbakyu() {
  const skin = [];
  const dark = [];
  const red = [];
  makeHead(skin, dark, 0, 1.44, 0);

  const hijabBack = new Mesh(new SphereGeometry(0.125, 14, 12), MAT.rambutHitam);
  hijabBack.position.set(0, 1.455, -0.015);
  dark.push(hijabBack);

  const hijabWrap = new Mesh(new TorusGeometry(0.118, 0.025, 8, 16), MAT.kebayaPutih);
  hijabWrap.rotation.x = Math.PI / 2 - 0.25;
  hijabWrap.position.set(0, 1.50, 0.01);

  for (const sx of [-0.115, 0.115]) {
    const fl = new Mesh(new SphereGeometry(0.026, 8, 6), MAT.bungaMerah);
    fl.position.set(sx, 1.42, 0.02);
    red.push(fl);
  }

  const torso = boxFromMin('kebaya_torso', MAT.kebayaPutih, -0.13, 0.78, -0.08, 0.13, 1.29, 0.08);
  const armR = boxFromMin('m_arm_r', MAT.kebayaPutih, 0.13, 0.85, -0.035, 0.20, 1.25, 0.035);
  const armL = boxFromMin('m_arm_l', MAT.kebayaPutih, -0.035, 0, -0.035, 0.035, 0.38, 0.035);
  armL.position.set(-0.18, 1.20, 0.12);
  armL.rotation.x = -1.0;
  armL.rotation.z = 0.32;

  const handR = new Mesh(new SphereGeometry(0.032, 8, 6), MAT.kulitKartun);
  handR.position.set(0.165, 0.82, 0);
  const handL = new Mesh(new SphereGeometry(0.034, 8, 6), MAT.kulitKartun);
  handL.position.set(-0.26, 1.28, 0.28);
  skin.push(handR, handL);

  const putih = merge('mbakyu_putih', [hijabWrap, torso, armL, armR]);
  const rok = cylinder('mbakyu_rok', MAT.batikPutih, 0.145, 0.70, 0, 0.43, 0, 12);

  dark.push(boxFromMin('m_shoe_l', MAT.rambutHitam, -0.09, 0, -0.04, -0.015, 0.06, 0.11));
  dark.push(boxFromMin('m_shoe_r', MAT.rambutHitam, 0.015, 0, -0.04, 0.09, 0.06, 0.11));

  const selempang = makeSelempang('sash_ms', 1.04, 0.088, -0.088, -1);

  return group('mbakyu', merge('mbakyu_kulit', skin), putih, rok, merge('mbakyu_gelap', dark), merge('mbakyu_bunga', red), ...selempang, collider('mbakyu', -0.22, 0, -0.14, 0.22, 1.58, 0.24), anchor('anchor_base', 0, 0, 0));
}

// 3. Seated Kakang (sitting on kursi_1 behind welcoming booth)
export function kakangDuduk() {
  const skin = [];
  const dark = [];
  const zTorso = -0.02;
  makeHead(skin, dark, 0, 1.18, zTorso);

  const udengCap = new Mesh(new CylinderGeometry(0.12, 0.125, 0.085, 14), MAT.batik);
  udengCap.position.set(0, 1.245, zTorso - 0.005);
  const udengBand = new Mesh(new TorusGeometry(0.116, 0.022, 8, 16), MAT.batik);
  udengBand.rotation.x = Math.PI / 2;
  udengBand.position.set(0, 1.215, zTorso);
  const lap = boxFromMin('k_lap', MAT.batik, -0.15, 0.43, -0.08, 0.15, 0.52, 0.24);
  const shins = boxFromMin('k_shins', MAT.batik, -0.145, 0.08, 0.12, 0.145, 0.46, 0.25);
  const batik = merge('kd_batik', [udengCap, udengBand, lap, shins]);

  dark.push(boxFromMin('kd_shoe_l', MAT.rambutHitam, -0.10, 0, 0.14, -0.02, 0.06, 0.27));
  dark.push(boxFromMin('kd_shoe_r', MAT.rambutHitam, 0.02, 0, 0.14, 0.10, 0.06, 0.27));

  const torso = boxFromMin('kd_torso', MAT.beskapHitam, -0.15, 0.48, zTorso - 0.085, 0.15, 1.02, zTorso + 0.085);
  const collar = cylinder('kd_collar', MAT.beskapHitam, 0.06, 0.05, 0, 1.04, zTorso, 10);
  const armL = boxFromMin('kd_arm_l', MAT.beskapHitam, -0.21, 0.62, zTorso - 0.03, -0.15, 0.98, zTorso + 0.16);
  const armR = boxFromMin('kd_arm_r', MAT.beskapHitam, 0.15, 0.62, zTorso - 0.03, 0.21, 0.98, zTorso + 0.16);
  const handL = new Mesh(new SphereGeometry(0.035, 8, 6), MAT.kulitKartun);
  handL.position.set(-0.18, 0.61, zTorso + 0.18);
  const handR = new Mesh(new SphereGeometry(0.035, 8, 6), MAT.kulitKartun);
  handR.position.set(0.18, 0.61, zTorso + 0.18);
  skin.push(handL, handR);

  const baju = merge('kd_baju', [torso, collar, armL, armR]);
  const selempang = makeSelempang('sash_kd', 0.77, zTorso + 0.095, zTorso - 0.095, 1);

  return group('kakang_duduk', merge('kd_kulit', skin), batik, baju, merge('kd_gelap', dark), ...selempang, collider('kakang_duduk', -0.21, 0, -0.14, 0.21, 1.34, 0.28), anchor('anchor_base', 0, 0, 0));
}

// 4. Seated Mbakyu (sitting on kursi_2 behind welcoming booth)
export function mbakyuDuduk() {
  const skin = [];
  const dark = [];
  const red = [];
  const zTorso = -0.02;
  makeHead(skin, dark, 0, 1.16, zTorso);

  const hijabBack = new Mesh(new SphereGeometry(0.125, 14, 12), MAT.rambutHitam);
  hijabBack.position.set(0, 1.175, zTorso - 0.015);
  dark.push(hijabBack);

  const hijabWrap = new Mesh(new TorusGeometry(0.118, 0.025, 8, 16), MAT.kebayaPutih);
  hijabWrap.rotation.x = Math.PI / 2 - 0.25;
  hijabWrap.position.set(0, 1.22, zTorso + 0.01);

  for (const sx of [-0.115, 0.115]) {
    const fl = new Mesh(new SphereGeometry(0.026, 8, 6), MAT.bungaMerah);
    fl.position.set(sx, 1.14, zTorso + 0.02);
    red.push(fl);
  }

  const torso = boxFromMin('kebaya_torso', MAT.kebayaPutih, -0.13, 0.48, zTorso - 0.08, 0.13, 1.00, zTorso + 0.08);
  const armL = boxFromMin('m_arm_l', MAT.kebayaPutih, -0.19, 0.62, zTorso - 0.03, -0.13, 0.96, zTorso + 0.16);
  const armR = boxFromMin('m_arm_r', MAT.kebayaPutih, 0.13, 0.62, zTorso - 0.03, 0.19, 0.96, zTorso + 0.16);
  const handL = new Mesh(new SphereGeometry(0.032, 8, 6), MAT.kulitKartun);
  handL.position.set(-0.16, 0.61, zTorso + 0.18);
  const handR = new Mesh(new SphereGeometry(0.032, 8, 6), MAT.kulitKartun);
  handR.position.set(0.16, 0.61, zTorso + 0.18);
  skin.push(handL, handR);

  const putih = merge('mbakyu_putih', [hijabWrap, torso, armL, armR]);
  const lap = boxFromMin('rok_lap', MAT.batikPutih, -0.145, 0.43, -0.08, 0.145, 0.52, 0.24);
  const shins = boxFromMin('rok_shins', MAT.batikPutih, -0.14, 0.08, 0.12, 0.14, 0.46, 0.25);
  const rok = merge('mbakyu_rok', [lap, shins]);

  dark.push(boxFromMin('m_shoe_l', MAT.rambutHitam, -0.10, 0, 0.14, -0.02, 0.06, 0.27));
  dark.push(boxFromMin('m_shoe_r', MAT.rambutHitam, 0.02, 0, 0.14, 0.10, 0.06, 0.27));

  const selempang = makeSelempang('sash_md', 0.76, zTorso + 0.088, zTorso - 0.088, -1);

  return group('mbakyu_duduk', merge('md_kulit', skin), putih, rok, merge('md_gelap', dark), merge('md_bunga', red), ...selempang, collider('mbakyu_duduk', -0.20, 0, -0.14, 0.20, 1.32, 0.28), anchor('anchor_base', 0, 0, 0));
}

writeGLB(path.join(OUT, 'kakang.glb'), kakang());
writeGLB(path.join(OUT, 'mbakyu.glb'), mbakyu());
writeGLB(path.join(OUT, 'kakang_duduk.glb'), kakangDuduk());
writeGLB(path.join(OUT, 'mbakyu_duduk.glb'), mbakyuDuduk());
console.log('Generated parts/people/*.glb');
