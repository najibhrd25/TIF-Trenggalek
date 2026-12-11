// Generates booth/lantai_booth.glb and booth/backdrop.glb for the 3m x 3m Tenda Kerucut (TIF Pasar Pon 2026).
import path from 'node:path';
import * as THREE from 'three';
import { writeGLB } from '../lib/glb-writer.mjs';
import { MAT, anchor, boxFromMin, collider, cylinder, group, merge, posterPlane } from '../lib/geom.mjs';

const OUT = path.resolve(import.meta.dirname, '../../parts/booth');

// 3.0m x 3.0m Tenda Kerucut footprint: X in [-1.50, 1.50], Z in [-1.50, 1.50]
export function lantaiBooth() {
  const hall = boxFromMin('hall_floor', MAT.hallFloor, -7, -0.05, -7, 7, 0, 7);
  const turf = boxFromMin('rumput_booth', MAT.rumput, -1.50, 0, -1.50, 1.50, 0.02, 1.50);

  const trimFront = boxFromMin('trim_front', MAT.trimBooth, -1.52, 0, 1.50, 1.52, 0.022, 1.52);
  const trimLeft = boxFromMin('trim_left', MAT.trimBooth, -1.52, 0, -1.50, -1.50, 0.022, 1.50);
  const trimRight = boxFromMin('trim_right', MAT.trimBooth, 1.50, 0, -1.50, 1.52, 0.022, 1.50);

  const colHall = collider('hall_floor', -7, -0.05, -7, 7, 0, 7);
  const colTurf = collider('rumput_booth', -1.50, 0, -1.50, 1.50, 0.02, 1.50);

  return group(
    'lantai_booth',
    hall, turf, trimFront, trimLeft, trimRight,
    colHall, colTurf,
    anchor('anchor_backdrop', 0, 0.02, -1.44),
    // Top (back): List inovasi yang dibuat (Berjejer Laptop)
    anchor('anchor_meja_inovasi', 0, 0.02, -1.10),
    // Left wall: Photobooth online
    anchor('anchor_photobooth', -1.18, 0.02, -0.05),
    // Right wall: List umkm local + welcoming drink/snack
    anchor('anchor_meja_umkm', 1.18, 0.02, -0.05),
    // Front-left corner: HPF / HSF
    anchor('anchor_hpf', -1.18, 0.02, 1.15),
    // Front-center: Welcoming booth + 2 chairs behind it
    anchor('anchor_welcoming', 0.05, 0.02, 1.06),
    anchor('anchor_kursi_1', -0.22, 0.02, 0.56),
    anchor('anchor_kursi_2', 0.32, 0.02, 0.56),
    // 2 Pairs Duta Wisata: 1 pair seated on kursi_1 & kursi_2, 1 pair standing in front directing visitors
    anchor('anchor_kakang_duduk', -0.22, 0.02, 0.56),
    anchor('anchor_mbakyu_duduk', 0.32, 0.02, 0.56),
    anchor('anchor_kakang_depan', 1.32, 0.0, 1.84),
    anchor('anchor_mbakyu_depan', -1.32, 0.0, 1.84),
  );
}

// Sculpted 3D Water Buffalo Head (Kepala Kerbau) mounted on top-center of backdrop
function kepalaKerbau(cx, cy, cz) {
  const skin = [];
  const plaque = cylinder('kerbau_plaque', MAT.kayuGelap, 0.19, 0.03, cx, cy, cz, 12);
  plaque.rotation.x = Math.PI / 2;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.21, 0.19), MAT.kerbauKulit);
  head.position.set(cx, cy + 0.02, cz + 0.10);
  skin.push(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.17), MAT.kerbauKulit);
  snout.position.set(cx, cy - 0.07, cz + 0.21);
  snout.rotation.x = 0.25;
  skin.push(snout);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.045), MAT.kerbauKulit);
    ear.position.set(cx + s * 0.14, cy + 0.05, cz + 0.08);
    ear.rotation.z = s * -0.25;
    skin.push(ear);
  }
  const kepala = merge('kerbau_kepala', skin);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.045), MAT.kerbauHidung);
  nose.name = 'kerbau_hidung';
  nose.position.set(cx, cy - 0.10, cz + 0.28);

  const horns = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const r = 0.035 * (1 - t * 0.65);
      const seg = cylinder(`horn_${s}_${i}`, MAT.kerbauTanduk, r, 0.08, 0, 0, 0, 8);
      const angle = t * 1.35;
      seg.position.set(
        cx + s * (0.10 + Math.sin(angle) * 0.22),
        cy + 0.09 + (1 - Math.cos(angle)) * 0.17,
        cz + 0.10 + t * 0.04,
      );
      seg.rotation.z = s * (1.25 - angle * 0.85);
      horns.push(seg);
    }
  }
  const tanduk = merge('kerbau_tanduk', horns);

  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), MAT.kerbauMata);
    eye.position.set(cx + s * 0.08, cy + 0.03, cz + 0.18);
    eyes.push(eye);
  }
  const mata = merge('kerbau_mata', eyes);

  return group('kepala_kerbau', plaque, kepala, nose, tanduk, mata);
}

// 3m x 3m Tenda Kerucut + 2m x 3m Backdrop + Side walls + Stop Kontak
export function backdrop() {
  const W = 3.00;
  const H_WALL = 2.00; // 2x3m backdrop
  const H_EAVE = 2.22; // Tenda Kerucut eave height
  const D = 0.05;

  // 2x3m Backdrop wall (3m wide x 2m tall)
  const wallBack = boxFromMin('backdrop_backing', MAT.backdropBack, -W / 2, 0, -D, W / 2, H_WALL, 0);
  const mural = posterPlane('pantai_kebo_mural', MAT.backdrop, W - 0.02, H_WALL - 0.02, 0, H_WALL / 2, 0.002);

  // Tenda Kerucut 4 corner poles (kept separate so each pole's AABB only covers its corner, not the whole interior)
  const poleBL = boxFromMin('pole_bl', MAT.tendaRangka, -W / 2, 0, -D, -W / 2 + 0.05, H_EAVE, 0);
  const poleBR = boxFromMin('pole_br', MAT.tendaRangka, W / 2 - 0.05, 0, -D, W / 2, H_EAVE, 0);
  const poleFL = boxFromMin('pole_fl', MAT.tendaRangka, -W / 2, 0, 2.89, -W / 2 + 0.05, H_EAVE, 2.94);
  const poleFR = boxFromMin('pole_fr', MAT.tendaRangka, W / 2 - 0.05, 0, 2.89, W / 2, H_EAVE, 2.94);

  // Side curtains / enclosed walls on left & right
  const wallLeft = boxFromMin('dinding_kiri', MAT.dindingBooth, -W / 2, 0, 0, -W / 2 + 0.04, H_WALL, 2.89);
  const wallRight = boxFromMin('dinding_kanan', MAT.dindingBooth, W / 2 - 0.04, 0, 0, W / 2, H_WALL, 2.89);

  // White Tenda Kerucut valance eaves on 4 sides (separate meshes so interior stays open)
  const valF = boxFromMin('val_f', MAT.tendaKain, -W / 2 - 0.02, H_WALL, 2.88, W / 2 + 0.02, H_EAVE + 0.02, 2.94);
  const valL = boxFromMin('val_l', MAT.tendaKain, -W / 2 - 0.02, H_WALL, -D, -W / 2 + 0.04, H_EAVE + 0.02, 2.94);
  const valR = boxFromMin('val_r', MAT.tendaKain, W / 2 - 0.04, H_WALL, -D, W / 2 + 0.02, H_EAVE + 0.02, 2.94);
  const valB = boxFromMin('val_b', MAT.tendaKain, -W / 2 - 0.02, H_WALL, -D, W / 2 + 0.02, H_EAVE + 0.02, 0.01);

  // Conical / Pyramidal Tenda Kerucut Roof (4-sided pyramid peaking at y = 3.45)
  const coneGeo = new THREE.ConeGeometry(2.16, 1.24, 4);
  coneGeo.rotateY(Math.PI / 4);
  coneGeo.translate(0, H_EAVE + 0.62, 1.44);
  const tendaAtap = new THREE.Mesh(coneGeo, MAT.tendaKain);
  tendaAtap.name = 'tenda_kerucut_atap';

  // Hanging central tent lamp inside the peak (for evening opening at 19.00 WIB)
  const lampCord = cylinder('tenda_lamp_cord', MAT.metalHitam, 0.008, 0.48, 0, 2.52, 1.44, 6);
  const lampCore = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), MAT.lenteraCahaya ?? MAT.ringLight);
  lampCore.name = 'lampu_cahaya';
  lampCore.position.set(0, 2.28, 1.44);
  lampCore.userData.castShadow = false;

  // Front Fascia Banner above front entrance (TIF 2026 - Pasar Pon)
  const fasciaBox = boxFromMin('fascia_box', MAT.backdropBack, -W / 2, H_WALL, 2.86, W / 2, H_EAVE + 0.36, 2.95);
  const fasciaArt = posterPlane('fascia_art', MAT.fascia, W - 0.04, 0.56, 0, H_WALL + 0.29, 2.952);

  // Back fascia banner inside too
  const backHeader = posterPlane('back_header_art', MAT.fascia, W - 0.04, 0.42, 0, H_WALL - 0.22, 0.004);

  // 3D Kepala Kerbau mounted at the top center of the backdrop
  const kerbau = kepalaKerbau(0, 1.62, 0.01);

  // SI-EKA & Peta Budaya QR panel on back-right of backdrop
  const siEkaBoard = boxFromMin('si_eka_board', MAT.kayuRustic, 0.96, 1.05, 0.005, 1.38, 1.60, 0.025);
  const siEkaArt = posterPlane('si_eka_art', MAT.siEka, 0.40, 0.50, 1.17, 1.325, 0.027);

  // Stop Kontak (power outlet box) on back-left of backdrop
  const stopKontak = boxFromMin('stop_kontak', MAT.stopKontak, -1.24, 0.35, 0.005, -1.10, 0.44, 0.035);

  const colBack = collider('backdrop', -W / 2, 0, -D, W / 2, H_WALL + 0.5, 0.04);
  const colLeft = collider('dinding_kiri', -W / 2, 0, 0, -W / 2 + 0.05, H_WALL, 2.92);
  const colRight = collider('dinding_kanan', W / 2 - 0.05, 0, 0, W / 2, H_WALL, 2.92);

  return group(
    'backdrop',
    wallBack, mural, poleBL, poleBR, poleFL, poleFR, wallLeft, wallRight, valF, valL, valR, valB, tendaAtap,
    lampCord, lampCore, fasciaBox, fasciaArt, backHeader, kerbau, siEkaBoard, siEkaArt, stopKontak,
    colBack, colLeft, colRight,
    anchor('anchor_base', 0, 0, 0),
    anchor('anchor_cahaya', 0, 2.24, 1.44),
  );
}

writeGLB(path.join(OUT, 'lantai_booth.glb'), lantaiBooth());
writeGLB(path.join(OUT, 'backdrop.glb'), backdrop());
console.log('Generated parts/booth/*.glb');
