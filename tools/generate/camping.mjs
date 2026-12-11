// Generates camping/teepee.glb, camping/kursi_camping.glb, camping/api_unggun.glb, camping/ring_light.glb
import path from 'node:path';
import * as THREE from 'three';
import { writeGLB } from '../lib/glb-writer.mjs';
import { MAT, anchor, boxFromMin, collider, cylinder, group, merge, meterUVs } from '../lib/geom.mjs';

const OUT = path.resolve(import.meta.dirname, '../../parts/camping');

// Canvas teepee tent with wooden poles and open front flap
export function teepee() {
  const R = 0.44, H = 1.32;
  // Open-front cone (thetaStart = 0.55 rad, thetaLength = 2*PI - 1.1 rad)
  const coneGeo = meterUVs(new THREE.ConeGeometry(R, H, 14, 1, true, 0.55, Math.PI * 2 - 1.1), 0.8);
  coneGeo.translate(0, H / 2, 0);
  const canvas = new THREE.Mesh(coneGeo, MAT.kanvasTeepee);
  canvas.name = 'teepee_kanvas';

  // 5 wooden poles extending above the apex
  const poles = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const p = cylinder(`pole${i}`, MAT.kayuRustic, 0.012, 1.56, 0, 0.78, 0, 8);
    p.position.set(Math.sin(a) * 0.22, 0.72, Math.cos(a) * 0.22);
    p.rotation.z = Math.sin(a) * 0.30;
    p.rotation.x = -Math.cos(a) * 0.30;
    poles.push(p);
  }
  const kayu = merge('teepee_poles', poles);

  // Dark cozy camping mat inside
  const matMesh = cylinder('teepee_mat', MAT.matCamping, R * 0.72, 0.03, 0, 0.015, 0, 12);
  const col = collider('teepee', -R * 0.85, 0, -R * 0.85, R * 0.85, H, R * 0.85);

  return group('teepee', canvas, kayu, matMesh, col, anchor('anchor_base', 0, 0, 0));
}

// Folding camping chair (wooden X-frame + cream canvas seat & backrest)
export function kursiCamping() {
  const wood = [];
  // Left & right X-legs
  for (const sx of [-0.17, 0.17]) {
    const leg1 = boxFromMin(`leg1_${sx}`, MAT.kayuRustic, sx - 0.012, 0, -0.012, sx + 0.012, 0.42, 0.012);
    leg1.rotation.x = 0.45;
    leg1.position.set(sx, 0.18, 0);
    const leg2 = boxFromMin(`leg2_${sx}`, MAT.kayuRustic, sx - 0.012, 0, -0.012, sx + 0.012, 0.42, 0.012);
    leg2.rotation.x = -0.45;
    leg2.position.set(sx, 0.18, 0);
    // Backrest upright & armrest
    const backPost = boxFromMin(`bp_${sx}`, MAT.kayuRustic, sx - 0.012, 0.28, -0.17, sx + 0.012, 0.62, -0.145);
    const arm = boxFromMin(`arm_${sx}`, MAT.kayuRustic, sx - 0.016, 0.42, -0.16, sx + 0.016, 0.445, 0.15);
    wood.push(leg1, leg2, backPost, arm);
  }
  const kayu = merge('kursi_kayu', wood);

  const seat = boxFromMin('kursi_seat', MAT.kanvasTeepee, -0.165, 0.28, -0.15, 0.165, 0.305, 0.16);
  const back = boxFromMin('kursi_back', MAT.kanvasTeepee, -0.165, 0.38, -0.168, 0.165, 0.60, -0.148);
  const kain = merge('kursi_kanvas', [seat, back]);
  const col = collider('kursi_camping', -0.19, 0, -0.19, 0.19, 0.62, 0.19);

  return group('kursi_camping', kayu, kain, col, anchor('anchor_base', 0, 0, 0));
}

// Artificial campfire: stone ring, stacked logs, glowing embers & warm flames
export function apiUnggun() {
  const stones = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), MAT.batuApi);
    s.name = `batu_${i}`;
    s.position.set(Math.cos(a) * 0.16, 0.025, Math.sin(a) * 0.16);
    s.scale.set(1.2, 0.7, 1.0);
    stones.push(s);
  }
  const ring = merge('api_batu', stones);

  const logs = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const l = cylinder(`log_${i}`, MAT.kayuApi, 0.024, 0.26, 0, 0, 0, 8);
    l.position.set(Math.cos(a) * 0.06, 0.055, Math.sin(a) * 0.06);
    l.rotation.z = Math.cos(a) * 0.85;
    l.rotation.x = -Math.sin(a) * 0.85;
    logs.push(l);
  }
  const kayu = merge('api_kayu', logs);

  const ember = cylinder('api_bara', MAT.baraApi, 0.10, 0.025, 0, 0.015, 0, 10);

  const flames = [];
  for (const [fx, fz, fh, fr] of [[0, 0, 0.22, 0.065], [-0.04, 0.03, 0.15, 0.042], [0.045, -0.02, 0.16, 0.045]]) {
    const fg = new THREE.ConeGeometry(fr, fh, 7);
    fg.translate(fx, 0.04 + fh / 2, fz);
    flames.push(new THREE.Mesh(fg, MAT.apiNyala));
  }
  const nyala = merge('lampu_cahaya', flames);
  nyala.userData.castShadow = false;

  const col = collider('api_unggun', -0.19, 0, -0.19, 0.19, 0.26, 0.19);
  return group('api_unggun', ring, kayu, ember, nyala, col, anchor('anchor_base', 0, 0, 0), anchor('anchor_cahaya', 0, 0.18, 0));
}

// Ring light on tripod stand
export function ringLight() {
  const parts = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = cylinder(`tleg_${i}`, MAT.metalHitam, 0.01, 0.56, 0, 0, 0, 6);
    leg.position.set(Math.sin(a) * 0.12, 0.25, Math.cos(a) * 0.12);
    leg.rotation.z = -Math.sin(a) * 0.42;
    leg.rotation.x = Math.cos(a) * 0.42;
    parts.push(leg);
  }
  parts.push(cylinder('pole_main', MAT.metalHitam, 0.012, 1.15, 0, 0.92, 0, 8));
  const stand = merge('ring_stand', parts);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 24), MAT.ringLight);
  ring.name = 'lampu_cahaya';
  ring.position.set(0, 1.56, 0);
  ring.userData.castShadow = false;

  const col = collider('ring_light', -0.18, 0, -0.18, 0.18, 1.70, 0.18);
  return group('ring_light', stand, ring, col, anchor('anchor_base', 0, 0, 0));
}

writeGLB(path.join(OUT, 'teepee.glb'), teepee());
writeGLB(path.join(OUT, 'kursi_camping.glb'), kursiCamping());
writeGLB(path.join(OUT, 'api_unggun.glb'), apiUnggun());
writeGLB(path.join(OUT, 'ring_light.glb'), ringLight());
console.log('Generated parts/camping/*.glb');
