// Generates display/meja_inovasi.glb, display/meja_photobooth.glb, display/meja_welcoming.glb, display/kursi_panitia.glb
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

// Right wall: List Inovasi yang Dibuat — Berjejer Laptop (3 laptops lined up + stop kontak)
export function mejaInovasi() {
  const W = 1.34, D = 0.42, H = 0.74;
  const desk = makeDesk(W, D, H);

  const chassisParts = [];
  const screens = [];
  const mats = [MAT.laptopScreen, MAT.monitorScreen, MAT.wayangScreen];
  for (let i = 0; i < 3; i++) {
    const lx = -0.38 + i * 0.38;
    const lp = makeLaptopParts(lx, H, 0.04, mats[i], 0.92);
    chassisParts.push(lp.base, lp.lid);
    screens.push(lp.scr);
  }
  chassisParts.push(boxFromMin('power_strip', MAT.stopKontak, -0.60, H, -0.15, -0.40, H + 0.025, -0.09));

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

  const ringStand = merge('pb_ring_stand', [
    cylinder('pb_rbase', MAT.metalHitam, 0.06, 0.015, 0.14, H + 0.008, -0.10, 8),
    cylinder('pb_rpole', MAT.metalHitam, 0.01, 0.22, 0.14, H + 0.12, -0.10, 6),
  ]);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 20), MAT.ringLight);
  ring.name = 'lampu_cahaya';
  ring.position.set(0.14, H + 0.32, -0.10);
  ring.userData.castShadow = false;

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

// Front-center: Round Cafe Table (Meja Bulat Cafe) for Welcoming Booth + WELCOME plaque + Masuk/Keluar signs
export function mejaWelcoming() {
  const R = 0.40, H = 0.76;

  // Round cafe table: weighted round metal base, central pedestal column, round wooden tabletop
  const base = cylinder('cafe_base', MAT.kakiMeja, 0.24, 0.025, 0, 0.0125, 0, 20);
  const column = cylinder('cafe_col', MAT.kakiMeja, 0.036, H - 0.055, 0, (H - 0.03) / 2, 0, 12);
  const top = cylinder('cafe_top', MAT.mejaKayu, R, 0.032, 0, H - 0.016, 0, 24);
  const metal = merge('cafe_pedestal', [base, column]);

  // Clean "WELCOME" plaque mounted on front rim of the cafe table
  const signBack = boxFromMin('wel_sign_back', MAT.kayuGelap, -0.24, 0.44, R - 0.05, 0.24, 0.68, R - 0.02);
  const sign = posterPlane('wel_sign', MAT.welcomingSign, 0.46, 0.20, 0, 0.56, R - 0.018);

  // Guestbook / reception laptop on left half of the round table
  const lp = makeLaptopParts(-0.14, H, -0.04, MAT.wayangScreen, 0.85);
  const chassis = merge('wel_laptop', [lp.base, lp.lid]);

  // Welcoming drink cups & snack tray on right half of the round table
  const tray = boxFromMin('wel_tray', MAT.kayuGelap, 0.06, H, -0.14, 0.30, H + 0.014, 0.08);
  const cups = merge('wel_cups', [
    cylinder('wc1', MAT.drinkCup, 0.026, 0.075, 0.13, H + 0.052, -0.01, 10),
    cylinder('wc2', MAT.drinkCup, 0.026, 0.075, 0.22, H + 0.052, -0.01, 10),
  ]);
  const snacks = boxFromMin('wel_snack_box', MAT.snackUmkm, 0.11, H + 0.014, -0.10, 0.25, H + 0.065, -0.05, 0.12);

  // Small round traffic signs attached on front-left (KELUAR) & front-right (MASUK) of the cafe table
  const rambuKeluarPole = cylinder('rk_pole', MAT.metalHitam, 0.006, 0.14, -0.30, H + 0.07, 0.24, 6);
  const rambuKeluarDisc = posterPlane('rk_disc', MAT.rambuKeluar, 0.15, 0.15, -0.30, H + 0.19, 0.245);
  const rambuMasukPole = cylinder('rm_pole', MAT.metalHitam, 0.006, 0.14, 0.30, H + 0.07, 0.24, 6);
  const rambuMasukDisc = posterPlane('rm_disc', MAT.rambuMasuk, 0.15, 0.15, 0.30, H + 0.19, 0.245);

  const col = collider('meja_welcoming', -R, 0, -R, R, H + 0.26, R);
  return group(
    'meja_welcoming',
    metal, top, signBack, sign, chassis, lp.scr, tray, cups, snacks,
    rambuKeluarPole, rambuKeluarDisc, rambuMasukPole, rambuMasukDisc, col,
    anchor('anchor_base', 0, 0, 0),
  );
}

// Staff / committee chair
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
writeGLB(path.join(OUT, 'meja_welcoming.glb'), mejaWelcoming());
writeGLB(path.join(OUT, 'kursi_panitia.glb'), kursiPanitia());
console.log('Generated parts/display/*.glb');
