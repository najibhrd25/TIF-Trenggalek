// Generates people/kakang.glb, people/mbakyu.glb (standing front), people/kakang_duduk.glb, people/mbakyu_duduk.glb (seated)
// All 4 Duta Wisata characters are in respectful Sungkem / Salam Hormat pose with layered eyes & traditional attire.
import path from 'node:path';
import { Mesh, SphereGeometry, CylinderGeometry, TorusGeometry } from 'three';
import { writeGLB } from '../lib/glb-writer.mjs';
import { MAT, anchor, boxFromMin, collider, cylinder, group, merge, posterPlane } from '../lib/geom.mjs';

const OUT = path.resolve(import.meta.dirname, '../../parts/people');

function makeHead(partsSkin, partsSclera, partsDark, partsLips, cx = 0, cy = 1.46, cz = 0) {
  const head = new Mesh(new SphereGeometry(0.115, 16, 14), MAT.kulitKartun);
  head.name = 'human_skin';
  head.position.set(cx, cy, cz);
  partsSkin.push(head);

  const neck = cylinder('neck', MAT.kulitKartun, 0.04, 0.08, cx, cy - 0.12, cz, 8);
  partsSkin.push(neck);

  // Subtle nose bridge
  const nose = new Mesh(new SphereGeometry(0.018, 8, 6), MAT.kulitKartun);
  nose.scale.set(0.8, 1.2, 1.1);
  nose.position.set(cx, cy - 0.01, cz + 0.112);
  partsSkin.push(nose);

  // Layered eye anatomy (sclera + iris/pupil + eyebrow)
  for (const sx of [-0.042, 0.042]) {
    const sclera = new Mesh(new SphereGeometry(0.017, 10, 8), MAT.mataPutih);
    sclera.position.set(cx + sx, cy + 0.018, cz + 0.098);
    partsSclera.push(sclera);

    const iris = new Mesh(new SphereGeometry(0.011, 8, 6), MAT.rambutHitam);
    iris.position.set(cx + sx, cy + 0.018, cz + 0.107);
    partsDark.push(iris);

    const brow = boxFromMin(`brow_${sx}`, MAT.rambutHitam, cx + sx - 0.018, cy + 0.038, cz + 0.102, cx + sx + 0.018, cy + 0.044, cz + 0.108);
    partsDark.push(brow);
  }

  // Gentle smile lips
  const lips = boxFromMin('lips', MAT.bibirMerah, cx - 0.025, cy - 0.048, cz + 0.102, cx + 0.025, cy - 0.038, cz + 0.110);
  partsLips.push(lips);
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

// Sungkem / Salam Hormat arms: elbows out slightly, forearms angled inward with palms pressed together in front of chest
function makeSungkemArms(sleeveMat, shoulderY, chestZ, halfW) {
  const sleeves = [];
  const hands = [];
  for (const s of [-1, 1]) {
    const upper = boxFromMin(`uarm_${s}`, sleeveMat, -0.034, -0.22, -0.034, 0.034, 0, 0.034);
    upper.position.set(s * (halfW + 0.025), shoulderY, chestZ);
    upper.rotation.x = -0.55;
    upper.rotation.z = s * 0.18;
    sleeves.push(upper);

    const fore = boxFromMin(`farm_${s}`, sleeveMat, -0.030, 0, -0.030, 0.030, 0.22, 0.030);
    fore.position.set(s * (halfW + 0.04), shoulderY - 0.18, chestZ + 0.11);
    fore.rotation.x = 0.55;
    fore.rotation.z = s * 0.72;
    sleeves.push(fore);

    // Pressed palms together at center chest (sungkem gesture)
    const palm = boxFromMin(`palm_${s}`, MAT.kulitKartun, -0.012, 0, -0.028, 0.012, 0.09, 0.028);
    palm.position.set(s * 0.013, shoulderY - 0.10, chestZ + 0.22);
    palm.rotation.x = 0.28;
    hands.push(palm);
  }
  return { sleeves, hands };
}

// 1. Standing Kakang (Sungkem pose in front right of stand)
export function kakang() {
  const skin = [];
  const sclera = [];
  const dark = [];
  const lips = [];
  makeHead(skin, sclera, dark, lips, 0, 1.48, 0);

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
  const sungkem = makeSungkemArms(MAT.beskapHitam, 1.26, 0, 0.15);
  skin.push(...sungkem.hands);

  const baju = merge('kakang_baju', [torso, collar, ...sungkem.sleeves]);
  const selempang = makeSelempang('sash_k', 1.07, 0.098, -0.098, 1);

  return group(
    'kakang',
    merge('human_skin_k', skin), merge('mata_putih_k', sclera), merge('kakang_gelap', dark), merge('bibir_k', lips),
    batik, baju, ...selempang,
    collider('kakang', -0.24, 0, -0.15, 0.24, 1.65, 0.28), anchor('anchor_base', 0, 0, 0),
  );
}

// 2. Standing Mbakyu (Sungkem pose in front left of stand)
export function mbakyu() {
  const skin = [];
  const sclera = [];
  const dark = [];
  const lips = [];
  const red = [];
  makeHead(skin, sclera, dark, lips, 0, 1.44, 0);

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
  const sungkem = makeSungkemArms(MAT.kebayaPutih, 1.23, 0, 0.13);
  skin.push(...sungkem.hands);

  const putih = merge('mbakyu_putih', [hijabWrap, torso, ...sungkem.sleeves]);
  const rok = cylinder('mbakyu_rok', MAT.batikPutih, 0.145, 0.70, 0, 0.43, 0, 12);

  dark.push(boxFromMin('m_shoe_l', MAT.rambutHitam, -0.09, 0, -0.04, -0.015, 0.06, 0.11));
  dark.push(boxFromMin('m_shoe_r', MAT.rambutHitam, 0.015, 0, -0.04, 0.09, 0.06, 0.11));

  const selempang = makeSelempang('sash_ms', 1.04, 0.088, -0.088, -1);

  return group(
    'mbakyu',
    merge('human_skin_m', skin), merge('mata_putih_m', sclera), merge('mbakyu_gelap', dark), merge('bibir_m', lips),
    putih, rok, merge('mbakyu_bunga', red), ...selempang,
    collider('mbakyu', -0.22, 0, -0.14, 0.22, 1.60, 0.26), anchor('anchor_base', 0, 0, 0),
  );
}

// 3. Seated Kakang (sitting on kursi_1 behind round cafe welcoming desk, Sungkem pose)
export function kakangDuduk() {
  const skin = [];
  const sclera = [];
  const dark = [];
  const lips = [];
  const zTorso = -0.02;
  makeHead(skin, sclera, dark, lips, 0, 1.18, zTorso);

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
  const sungkem = makeSungkemArms(MAT.beskapHitam, 0.96, zTorso, 0.15);
  skin.push(...sungkem.hands);

  const baju = merge('kd_baju', [torso, collar, ...sungkem.sleeves]);
  const selempang = makeSelempang('sash_kd', 0.77, zTorso + 0.095, zTorso - 0.095, 1);

  return group(
    'kakang_duduk',
    merge('human_skin_kd', skin), merge('mata_putih_kd', sclera), merge('kd_gelap', dark), merge('bibir_kd', lips),
    batik, baju, ...selempang,
    collider('kakang_duduk', -0.24, 0, -0.14, 0.24, 1.36, 0.28), anchor('anchor_base', 0, 0, 0),
  );
}

// 4. Seated Mbakyu (sitting on kursi_2 behind round cafe welcoming desk, Sungkem pose)
export function mbakyuDuduk() {
  const skin = [];
  const sclera = [];
  const dark = [];
  const lips = [];
  const red = [];
  const zTorso = -0.02;
  makeHead(skin, sclera, dark, lips, 0, 1.16, zTorso);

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
  const sungkem = makeSungkemArms(MAT.kebayaPutih, 0.94, zTorso, 0.13);
  skin.push(...sungkem.hands);

  const putih = merge('mbakyu_putih', [hijabWrap, torso, ...sungkem.sleeves]);
  const lap = boxFromMin('rok_lap', MAT.batikPutih, -0.145, 0.43, -0.08, 0.145, 0.52, 0.24);
  const shins = boxFromMin('rok_shins', MAT.batikPutih, -0.14, 0.08, 0.12, 0.14, 0.46, 0.25);
  const rok = merge('mbakyu_rok', [lap, shins]);

  dark.push(boxFromMin('m_shoe_l', MAT.rambutHitam, -0.10, 0, 0.14, -0.02, 0.06, 0.27));
  dark.push(boxFromMin('m_shoe_r', MAT.rambutHitam, 0.02, 0, 0.14, 0.10, 0.06, 0.27));

  const selempang = makeSelempang('sash_md', 0.76, zTorso + 0.088, zTorso - 0.088, -1);

  return group(
    'mbakyu_duduk',
    merge('human_skin_md', skin), merge('mata_putih_md', sclera), merge('md_gelap', dark), merge('bibir_md', lips),
    putih, rok, merge('md_bunga', red), ...selempang,
    collider('mbakyu_duduk', -0.22, 0, -0.14, 0.22, 1.34, 0.28), anchor('anchor_base', 0, 0, 0),
  );
}

writeGLB(path.join(OUT, 'kakang.glb'), kakang());
writeGLB(path.join(OUT, 'mbakyu.glb'), mbakyu());
writeGLB(path.join(OUT, 'kakang_duduk.glb'), kakangDuduk());
writeGLB(path.join(OUT, 'mbakyu_duduk.glb'), mbakyuDuduk());
console.log('Generated parts/people/*.glb');
