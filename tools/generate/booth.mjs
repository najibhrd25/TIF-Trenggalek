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
    // Left wall: Photobooth online + 3 Wayang + Spinwheel
    anchor('anchor_photobooth', -1.18, 0.02, -0.05),
    // Right wall: List inovasi yang dibuat (Berjejer Laptop, replacing UMKM)
    anchor('anchor_meja_inovasi', 1.18, 0.02, -0.05),
    // Front-left corner: HPF / HSF
    anchor('anchor_hpf', -1.18, 0.02, 1.15),
    // Front-center: Round cafe Welcoming booth + 2 chairs behind it
    anchor('anchor_welcoming', 0.05, 0.02, 1.12),
    anchor('anchor_kursi_1', -0.25, 0.02, 0.42),
    anchor('anchor_kursi_2', 0.35, 0.02, 0.42),
    // 2 Pairs Duta Wisata: 1 pair seated on kursi_1 & kursi_2, 1 pair standing in front directing visitors
    anchor('anchor_kakang_duduk', -0.25, 0.02, 0.42),
    anchor('anchor_mbakyu_duduk', 0.35, 0.02, 0.42),
    anchor('anchor_kakang_depan', 1.32, 0.0, 1.84),
    anchor('anchor_mbakyu_depan', -1.32, 0.0, 1.84),
  );
}

// Realistic sculpted 3D Water Buffalo Head (Kepala Kerbau) with tapered snout, nostrils, clearcoat eyes & ridged horns
function kepalaKerbau(cx, cy, cz) {
  const skin = [];
  const plaque = cylinder('kerbau_plaque', MAT.kayuGelap, 0.22, 0.03, cx, cy, cz, 16);
  plaque.rotation.x = Math.PI / 2;

  // Neck base connecting to plaque
  const neck = cylinder('kerbau_neck', MAT.kerbauKulit, 0.125, 0.14, cx, cy, cz + 0.06, 12);
  neck.rotation.x = Math.PI / 2;
  skin.push(neck);

  // Sculpted organic cranium & brow ridge
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), MAT.kerbauKulit);
  head.scale.set(0.95, 1.05, 1.15);
  head.position.set(cx, cy + 0.03, cz + 0.14);
  skin.push(head);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.055, 0.12), MAT.kerbauKulit);
  brow.position.set(cx, cy + 0.075, cz + 0.17);
  skin.push(brow);

  // Tapered organic snout / bridge
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.095, 0.18, 12), MAT.kerbauKulit);
  snout.rotation.x = Math.PI / 2 + 0.35;
  snout.position.set(cx, cy - 0.065, cz + 0.23);
  skin.push(snout);

  // Flared ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), MAT.kerbauKulit);
    ear.scale.set(1.5, 0.45, 0.65);
    ear.position.set(cx + s * 0.16, cy + 0.05, cz + 0.11);
    ear.rotation.z = s * -0.22;
    ear.rotation.y = s * -0.25;
    skin.push(ear);
  }
  const kepala = merge('kerbau_kulit', skin);

  // Wet muzzle & sculpted nostrils
  const noseParts = [];
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), MAT.kerbauHidung);
  muzzle.scale.set(1.1, 0.72, 0.75);
  muzzle.position.set(cx, cy - 0.11, cz + 0.30);
  noseParts.push(muzzle);
  const hidung = merge('kerbau_hidung', noseParts);

  // Multi-segment sweeping ridged crescent horns (10 segments + ridge rings per side)
  const horns = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      const r = 0.044 * (1 - t * 0.78);
      const ridge = (i < 5 && i % 2 === 0) ? 1.12 : 1.0;
      const seg = cylinder(`horn_${s}_${i}`, MAT.kerbauTanduk, r * ridge, 0.065, 0, 0, 0, 10);
      const angle = t * 1.55;
      seg.position.set(
        cx + s * (0.095 + Math.sin(angle) * 0.27),
        cy + 0.09 + (1 - Math.cos(angle)) * 0.21,
        cz + 0.11 + Math.sin(t * Math.PI) * 0.05,
      );
      seg.rotation.z = s * (1.35 - angle * 0.92);
      seg.rotation.x = 0.15;
      horns.push(seg);
    }
  }
  const tanduk = merge('kerbau_tanduk', horns);

  // Glossy clearcoat eyes
  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), MAT.kerbauMata);
    eye.position.set(cx + s * 0.088, cy + 0.032, cz + 0.22);
    eyes.push(eye);
  }
  const mata = merge('kerbau_mata', eyes);

  // Dedicated small spotlight fixture mounted above the buffalo head
  const spotHousing = boxFromMin('kerbau_sorot_box', MAT.metalHitam, cx - 0.04, cy + 0.38, cz + 0.32, cx + 0.04, cy + 0.44, cz + 0.40);
  const spotArm = boxFromMin('kerbau_sorot_arm', MAT.metalHitam, cx - 0.015, cy + 0.39, cz, cx + 0.015, cy + 0.42, cz + 0.34);

  return group('kepala_kerbau', plaque, kepala, hidung, tanduk, mata, spotHousing, spotArm, anchor('anchor_sorot', cx, cy + 0.36, cz + 0.36));
}

// Sculpted 3D Kelelawar (Goa Lowo Bat Icon) for instant theme switching
function kelelawarIcon(cx, cy, cz) {
  const body = [];
  const plaque = cylinder('kelelawar_plaque', MAT.kayuGelap, 0.22, 0.03, cx, cy, cz, 16);
  plaque.rotation.x = Math.PI / 2;

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), MAT.kelelawarKulit);
  torso.scale.set(0.85, 1.35, 0.75);
  torso.position.set(cx, cy - 0.02, cz + 0.09);
  body.push(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), MAT.kelelawarKulit);
  head.position.set(cx, cy + 0.10, cz + 0.11);
  body.push(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.06, 8), MAT.kelelawarKulit);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(cx, cy + 0.09, cz + 0.17);
  body.push(snout);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 6), MAT.kelelawarKulit);
    ear.position.set(cx + s * 0.042, cy + 0.18, cz + 0.10);
    ear.rotation.z = s * -0.25;
    body.push(ear);
  }
  const kulit = merge('kelelawar_kulit', body);

  const wings = [];
  for (const s of [-1, 1]) {
    const bone1 = cylinder(`wbone1_${s}`, MAT.kelelawarSayap, 0.012, 0.24, 0, 0, 0, 8);
    bone1.position.set(cx + s * 0.16, cy + 0.09, cz + 0.10);
    bone1.rotation.z = s * -1.25;
    wings.push(bone1);

    const bone2 = cylinder(`wbone2_${s}`, MAT.kelelawarSayap, 0.010, 0.22, 0, 0, 0, 8);
    bone2.position.set(cx + s * 0.34, cy + 0.06, cz + 0.12);
    bone2.rotation.z = s * 1.15;
    wings.push(bone2);

    const mem1 = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.015), MAT.kelelawarSayap);
    mem1.position.set(cx + s * 0.16, cy + 0.01, cz + 0.10);
    mem1.rotation.z = s * 0.18;
    mem1.rotation.y = s * -0.15;
    wings.push(mem1);

    const mem2 = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.15, 0.014), MAT.kelelawarSayap);
    mem2.position.set(cx + s * 0.33, cy - 0.02, cz + 0.13);
    mem2.rotation.z = s * -0.22;
    mem2.rotation.y = s * -0.25;
    wings.push(mem2);
  }
  const sayap = merge('kelelawar_sayap', wings);

  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), MAT.kelelawarMata);
    eye.position.set(cx + s * 0.025, cy + 0.11, cz + 0.165);
    eyes.push(eye);
  }
  const mata = merge('kelelawar_mata', eyes);

  return group('kelelawar_icon', plaque, kulit, sayap, mata);
}

// 3m x 3m Tenda Kerucut + 2m x 3m Backdrop + Side walls + Stop Kontak
export function backdrop() {
  const W = 3.00;
  const H_WALL = 2.00; // 2x3m backdrop
  const H_EAVE = 2.22; // Tenda Kerucut eave height
  const D = 0.05;

  // 2x3m Backdrop wall (3m wide x 2m tall) + both switchable theme groups
  const wallBack = boxFromMin('backdrop_backing', MAT.backdropBack, -W / 2, 0, -D, W / 2, H_WALL, 0);
  const muralKerbau = posterPlane('pantai_kebo_mural', MAT.backdrop, W - 0.02, H_WALL - 0.02, 0, H_WALL / 2, 0.002);
  const muralGoaLowo = posterPlane('goa_lowo_mural', MAT.backdropGoaLowo, W - 0.02, H_WALL - 0.02, 0, H_WALL / 2, 0.002);

  // Tenda Kerucut 4 corner poles
  const poleBL = boxFromMin('pole_bl', MAT.tendaRangka, -W / 2, 0, -D, -W / 2 + 0.05, H_EAVE, 0);
  const poleBR = boxFromMin('pole_br', MAT.tendaRangka, W / 2 - 0.05, 0, -D, W / 2, H_EAVE, 0);
  const poleFL = boxFromMin('pole_fl', MAT.tendaRangka, -W / 2, 0, 2.89, -W / 2 + 0.05, H_EAVE, 2.94);
  const poleFR = boxFromMin('pole_fr', MAT.tendaRangka, W / 2 - 0.05, 0, 2.89, W / 2, H_EAVE, 2.94);

  // Outer white side walls + inner black fabric drapes (behind Wayang & behind Laptops)
  const wallLeft = boxFromMin('dinding_kiri', MAT.dindingBooth, -W / 2, 0, 0, -W / 2 + 0.04, H_WALL, 2.89);
  const wallRight = boxFromMin('dinding_kanan', MAT.dindingBooth, W / 2 - 0.04, 0, 0, W / 2, H_WALL, 2.89);
  const kainKiri = boxFromMin('kain_hitam_kiri', MAT.kainHitam, -W / 2 + 0.041, 0.02, 0.02, -W / 2 + 0.048, H_WALL - 0.02, 2.86);
  const kainKanan = boxFromMin('kain_hitam_kanan', MAT.kainHitam, W / 2 - 0.048, 0.02, 0.02, W / 2 - 0.041, H_WALL - 0.02, 2.86);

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

  // Switchable theme groups: Kerbau (Pantai Kebo) vs Goa Lowo (Kelelawar)
  const kerbau = kepalaKerbau(0, 1.62, 0.01);
  const kelelawar = kelelawarIcon(0, 1.62, 0.01);
  const temaKerbau = group('tema_kerbau', muralKerbau, kerbau);
  const temaGoaLowo = group('tema_gowalowo', muralGoaLowo, kelelawar);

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
    wallBack, poleBL, poleBR, poleFL, poleFR, wallLeft, wallRight, kainKiri, kainKanan,
    valF, valL, valR, valB, tendaAtap, lampCord, lampCore, fasciaBox, fasciaArt, backHeader,
    temaKerbau, temaGoaLowo, siEkaBoard, siEkaArt, stopKontak,
    colBack, colLeft, colRight,
    anchor('anchor_base', 0, 0, 0),
    anchor('anchor_cahaya', 0, 2.24, 1.44),
  );
}

writeGLB(path.join(OUT, 'lantai_booth.glb'), lantaiBooth());
writeGLB(path.join(OUT, 'backdrop.glb'), backdrop());
console.log('Generated parts/booth/*.glb');
