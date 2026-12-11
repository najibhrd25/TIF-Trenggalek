// Generates display/meja_inovasi.glb, display/meja_photobooth.glb, display/meja_umkm.glb, display/meja_welcoming.glb, display/kursi_panitia.glb
import path from 'node:path';
import * as THREE from 'three';
import { writeGLB } from '../lib/glb-writer.mjs';
import { MAT, anchor, boxFromMin, collider, cylinder, group, merge, posterPlane } from '../lib/geom.mjs';

const OUT = path.resolve(import.meta.dirname, '../../parts/display');

function makeDesk(w, d, h) {
  const top = boxFromMin('desk_top', MAT.mejaKayu, -w / 2, h - 0.03, -d / 2, w / 2, h, d / 2);
  const legs = [];
  for (const [lx, lz] of [
    [-w / 2 + 0.03, -d / 2 + 0.03], [w / 2 - 0.03, -d / 2 + 0.03],
    [-w / 2 + 0.03, d / 2 - 0.03], [w / 2 - 0.03, d / 2 - 0.03],
  ]) {
    legs.push(boxFromMin(`leg_${lx}_${lz}`, MAT.kakiMeja, lx - 0.018, 0, lz - 0.018, lx + 0.018, h - 0.03, lz + 0.018));
  }
  return { top, legs: merge('desk_legs', legs) };
}

function makeLaptopParts(ox, oy, oz, screenMat, scale = 1) {
  const w = 0.14 * scale, d = 0.09 * scale, lh = 0.18 * scale;
  const base = boxFromMin(`lbase_${ox}`, MAT.metalHitam, ox - w, oy, oz - d, ox + w, oy + 0.014, oz + d);
  const lid = boxFromMin(`llid_${ox}`, MAT.metalHitam, ox - w, 0, -0.005, ox + w, lh, 0.005);
  lid.position.set(0, oy + 0.014, oz - d + 0.006);
  lid.rotation.x = -0.22;
  const scr = posterPlane(`lscr_${ox}`, screenMat, w * 1.85, lh * 0.88, ox, oy + 0.014 + lh * 0.52, oz - d - 0.012);
  scr.rotation.x = -0.22;
  return { base, lid, scr };
}

// Top (Back): List Inovasi yang Dibuat — Berjejer Laptop (4 laptops in a row + stop kontak)
export function mejaInovasi() {
  const W = 1.76, D = 0.44, H = 0.74;
  const desk = makeDesk(W, D, H);

  const chassisParts = [];
  const screens = [];
  const mats = [MAT.laptopScreen, MAT.monitorScreen, MAT.wayangScreen, MAT.laptopScreen];
  for (let i = 0; i < 4; i++) {
    const lx = -0.60 + i * 0.40;
    const lp = makeLaptopParts(lx, H, 0.04, mats[i], 0.92);
    chassisParts.push(lp.base, lp.lid);
    screens.push(lp.scr);
  }
  // Stop kontak extension strip on the desk
  chassisParts.push(boxFromMin('power_strip', MAT.stopKontak, -0.78, H, -0.16, -0.52, H + 0.025, -0.10));

  const chassis = merge('inovasi_laptops', chassisParts);
  const col = collider('meja_inovasi', -W / 2, 0, -D / 2, W / 2, H + 0.24, D / 2);

  return group('meja_inovasi', desk.top, desk.legs, chassis, ...screens, col, anchor('anchor_base', 0, 0, 0));
}

// Left wall: Photobooth Online desk (laptop + tabletop ring light + prize spinwheel + 3 Wayang props above)
export function mejaPhotobooth() {
  const W = 1.34, D = 0.42, H = 0.74;
  const desk = makeDesk(W, D, H);

  const lp = makeLaptopParts(-0.20, H, 0.04, MAT.photoboothScreen, 1.05);
  const chassis = merge('pb_chassis', [lp.base, lp.lid]);

  // Small tabletop ring light behind/beside laptop
  const ringStand = merge('pb_ring_stand', [
    cylinder('pb_rbase', MAT.metalHitam, 0.06, 0.015, 0.14, H + 0.008, -0.10, 8),
    cylinder('pb_rpole', MAT.metalHitam, 0.01, 0.22, 0.14, H + 0.12, -0.10, 6),
  ]);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 20), MAT.ringLight);
  ring.name = 'lampu_cahaya';
  ring.position.set(0.14, H + 0.32, -0.10);
  ring.userData.castShadow = false;

  // Tabletop Prize Spinwheel right next to the laptop
  const wheelStand = merge('spinwheel_stand', [
    boxFromMin('sw_base', MAT.metalHitam, 0.34, H, -0.06, 0.56, H + 0.018, 0.12),
    cylinder('sw_pole', MAT.metalHitam, 0.012, 0.24, 0.45, H + 0.13, -0.01, 8),
    boxFromMin('sw_pointer', MAT.bungaMerah, 0.44, H + 0.36, 0.01, 0.46, H + 0.40, 0.03),
  ]);
  const wheelGeo = new THREE.CircleGeometry(0.14, 24);
  const wheel = new THREE.Mesh(wheelGeo, MAT.spinwheel);
  wheel.name = 'spinwheel_disc';
  wheel.position.set(0.45, H + 0.24, 0.015);

  // 3 Transparent-alpha Wayang Kulit photo props lined up above the photobooth desk (by Kang Attar)
  const wayangRail = boxFromMin('wayang_rail', MAT.kayuRustic, -0.56, 1.28, -0.20, 0.56, 1.32, -0.16);
  const wayangMats = [MAT.wayangProp1, MAT.wayangProp2, MAT.wayangProp3];
  const wayangProps = [];
  for (let i = 0; i < 3; i++) {
    const wx = -0.36 + i * 0.36;
    // Pivoted at gapit base so it can sway gently like a dalang puppet
    const p = posterPlane(`wayang_kulit_${i + 1}`, wayangMats[i], 0.28, 0.46, 0, 0.23, 0);
    const wg = group(`wayang_kulit_grp_${i + 1}`, p);
    wg.position.set(wx, 1.32, -0.165);
    wayangProps.push(wg);
  }

  const col = collider('meja_photobooth', -W / 2, 0, -D / 2, W / 2, 1.80, D / 2);
  return group(
    'meja_photobooth',
    desk.top, desk.legs, chassis, lp.scr, ringStand, ring,
    wheelStand, wheel, wayangRail, ...wayangProps, col,
    anchor('anchor_base', 0, 0, 0),
  );
}

// Right wall: List UMKM Local + Welcoming Drink & Small Snacks
export function mejaUmkm() {
  const W = 1.34, D = 0.42, H = 0.74;
  const desk = makeDesk(W, D, H);

  // Batik Trenggalek table runner
  const batik = boxFromMin('batik_runner', MAT.batik, -0.52, H + 0.001, -D / 2, -0.10, H + 0.008, D / 2 + 0.01);

  // UMKM Local snack pouches
  const snacks = [];
  for (let i = 0; i < 6; i++) {
    const sx = -0.54 + i * 0.15;
    snacks.push(boxFromMin(`umkm_f_${i}`, MAT.snackUmkm, sx - 0.04, H + 0.008, 0.04, sx + 0.04, H + 0.15, 0.11, 0.14));
    snacks.push(boxFromMin(`umkm_b_${i}`, MAT.snackUmkm, sx - 0.04, H + 0.008, -0.12, sx + 0.04, H + 0.18, -0.05, 0.14));
  }
  const umkm = merge('snack_umkm', snacks);

  // Welcoming drink cups & lids on the front-facing end (toward entrance)
  const cups = [];
  const lids = [];
  for (const [cx, cz] of [[0.42, 0.06], [0.54, 0.06], [0.42, -0.06], [0.54, -0.06]]) {
    cups.push(cylinder(`cup_${cx}_${cz}`, MAT.drinkCup, 0.032, 0.09, cx, H + 0.05, cz, 10));
    lids.push(cylinder(`lid_${cx}_${cz}`, MAT.drinkLid, 0.034, 0.015, cx, H + 0.10, cz, 10));
  }
  const cupMesh = merge('welcoming_cups', cups);
  const lidMesh = merge('welcoming_lids', lids);

  const col = collider('meja_umkm', -W / 2, 0, -D / 2, W / 2, H + 0.20, D / 2);
  return group('meja_umkm', desk.top, desk.legs, batik, umkm, cupMesh, lidMesh, col, anchor('anchor_base', 0, 0, 0));
}

// Front-center: Welcoming Booth (directing visitors left/right + welcoming drink/snack + guestbook laptop)
export function mejaWelcoming() {
  const W = 0.88, D = 0.44, H = 0.76;
  const desk = makeDesk(W, D, H);

  // Front reception modesty panel with Welcoming Sign
  const apron = boxFromMin('wel_apron', MAT.mejaKayu, -W / 2 + 0.03, 0.18, D / 2 - 0.04, W / 2 - 0.03, H - 0.03, D / 2 - 0.02);
  const sign = posterPlane('wel_sign', MAT.welcomingSign, 0.72, 0.30, 0, 0.46, D / 2 - 0.018);

  // Guestbook / Wayang reception laptop on left half of desk
  const lp = makeLaptopParts(-0.18, H, 0.02, MAT.wayangScreen, 0.90);
  const chassis = merge('wel_laptop', [lp.base, lp.lid]);

  // Welcoming drink & small snack tray on right half of desk
  const tray = boxFromMin('wel_tray', MAT.kayuGelap, 0.10, H, -0.10, 0.38, H + 0.015, 0.12);
  const cups = merge('wel_cups', [
    cylinder('wc1', MAT.drinkCup, 0.028, 0.08, 0.18, H + 0.055, 0.02, 10),
    cylinder('wc2', MAT.drinkCup, 0.028, 0.08, 0.28, H + 0.055, 0.02, 10),
  ]);
  const snacks = boxFromMin('wel_snack_box', MAT.snackUmkm, 0.16, H + 0.015, -0.07, 0.32, H + 0.07, -0.01, 0.12);

  // Small round traffic signs attached to the front left (KELUAR) & right (MASUK) of the welcoming desk
  const rambuKeluarPole = cylinder('rk_pole', MAT.metalHitam, 0.006, 0.14, -0.36, H + 0.07, D / 2 - 0.03, 6);
  const rambuKeluarDisc = posterPlane('rk_disc', MAT.rambuKeluar, 0.15, 0.15, -0.36, H + 0.19, D / 2 - 0.025);
  const rambuMasukPole = cylinder('rm_pole', MAT.metalHitam, 0.006, 0.14, 0.36, H + 0.07, D / 2 - 0.03, 6);
  const rambuMasukDisc = posterPlane('rm_disc', MAT.rambuMasuk, 0.15, 0.15, 0.36, H + 0.19, D / 2 - 0.025);

  const col = collider('meja_welcoming', -W / 2, 0, -D / 2, W / 2, H + 0.26, D / 2);
  return group(
    'meja_welcoming',
    desk.top, desk.legs, apron, sign, chassis, lp.scr, tray, cups, snacks,
    rambuKeluarPole, rambuKeluarDisc, rambuMasukPole, rambuMasukDisc, col,
    anchor('anchor_base', 0, 0, 0),
  );
}

// Staff / committee chair (2 chairs provided per TM report)
export function kursiPanitia() {
  const frame = [];
  frame.push(cylinder('chair_stem', MAT.metalHitam, 0.022, 0.34, 0, 0.22, 0, 8));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = boxFromMin(`cleg_${i}`, MAT.metalHitam, -0.015, 0, -0.015, 0.015, 0.03, 0.20);
    leg.rotation.y = a;
    leg.position.set(Math.sin(a) * 0.10, 0.04, Math.cos(a) * 0.10);
    frame.push(leg);
  }
  const metal = merge('chair_frame', frame);

  const seat = boxFromMin('chair_seat', MAT.kursiKain, -0.19, 0.40, -0.18, 0.19, 0.45, 0.18);
  const back = boxFromMin('chair_back', MAT.kursiKain, -0.18, 0.48, -0.19, 0.18, 0.86, -0.14);
  const kain = merge('chair_kain', [seat, back]);
  const col = collider('kursi_panitia', -0.20, 0, -0.20, 0.20, 0.88, 0.20);

  return group('kursi_panitia', metal, kain, col, anchor('anchor_base', 0, 0, 0));
}

writeGLB(path.join(OUT, 'meja_inovasi.glb'), mejaInovasi());
writeGLB(path.join(OUT, 'meja_photobooth.glb'), mejaPhotobooth());
writeGLB(path.join(OUT, 'meja_umkm.glb'), mejaUmkm());
writeGLB(path.join(OUT, 'meja_welcoming.glb'), mejaWelcoming());
writeGLB(path.join(OUT, 'kursi_panitia.glb'), kursiPanitia());
console.log('Generated parts/display/*.glb');
