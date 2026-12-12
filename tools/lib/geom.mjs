// Shared building blocks for component generators.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer';

await MeshoptSimplifier.ready;

function mat(name, texture, color = 0xffffff, roughness = 0.85, extra = {}) {
  const m = new THREE.MeshStandardMaterial({ name, color, roughness, metalness: extra.metalness ?? 0 });
  if (texture) m.userData.texture = texture;
  if (extra.normal) m.userData.normal = extra.normal;
  if (extra.mr) m.userData.mr = extra.mr;
  if (extra.tile) m.userData.tile = extra.tile;
  if (extra.doubleSide) m.side = THREE.DoubleSide;
  return m;
}

function glow(name, color, intensity, baseColor = 0x000000) {
  return new THREE.MeshStandardMaterial({
    name,
    color: baseColor,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.9,
    metalness: 0,
  });
}

function cutout(name, texture, roughness = 0.45, metalness = 0.25) {
  const m = mat(name, texture, 0xffffff, roughness, { metalness, doubleSide: true });
  m.alphaTest = 0.5;
  return m;
}

export const MAT = {
  // Tenda kerucut & booth structure
  hallFloor: mat('Hall_Floor', 'booth/hall_floor.png', 0xffffff, 0.85, { tile: 2.0 }),
  rumput: mat('Rumput_Hijau', 'booth/rumput.png', 0xffffff, 0.95, { tile: 0.6 }),
  tendaKain: mat('Tenda_Kain', null, 0xf6f5f0, 0.85, { doubleSide: true }),
  tendaRangka: mat('Tenda_Rangka', null, 0xd8dce2, 0.4, { metalness: 0.6 }),
  trimBooth: mat('Trim_Booth', null, 0x22252a, 0.4, { metalness: 0.6 }),
  backdrop: mat('Backdrop_TIF', 'booth/panorama_pantai_kebo.png', 0xffffff, 0.75),
  backdropGoaLowo: mat('Backdrop_GoaLowo', 'booth/panorama_goa_lowo.png', 0xffffff, 0.75),
  kainHitam: mat('Kain_Hitam', null, 0x15161a, 0.92, { doubleSide: true }),
  fascia: mat('Fascia_Trenggalek', 'booth/fascia_trenggalek.png', 0xffffff, 0.55),
  backdropBack: mat('Backdrop_Back', null, 0x2b2d30, 0.85),
  siEka: mat('Sign_SiEka', 'booth/si_eka_qr.png', 0xffffff, 0.6),
  ekrafSign: mat('Sign_Ekraf', 'booth/tanda_ekraf.png', 0xffffff, 0.7),
  stopKontak: mat('Stop_Kontak', null, 0xf2f2f2, 0.5),
  welcomingSign: mat('Welcoming_Sign', 'booth/welcoming_sign.png', 0xffffff, 0.65),
  drinkCup: mat('Drink_Cup', null, 0x7dd3fc, 0.35),
  drinkLid: mat('Drink_Lid', null, 0xf59e0b, 0.5),

  // Rustic wood & Wayang Digital
  kayuRustic: mat('Kayu_Rustic', 'wayang/kayu_rustic.png', 0xffffff, 0.85, { tile: 0.6 }),
  kayuGelap: mat('Kayu_Gelap', 'wayang/kayu_rustic.png', 0x8b6b4a, 0.85, { tile: 0.6 }),
  wayangScreen: glow('Wayang_Screen', 0xfff4d8, 0.65, 0xffffff),
  wayangSign: mat('Wayang_Sign', 'wayang/wayang_sign.png', 0xffffff, 0.7),

  // Camping area
  kanvasTeepee: mat('Kanvas_Teepee', 'camping/kanvas_teepee.png', 0xffffff, 0.92, { tile: 0.8, doubleSide: true }),
  matCamping: mat('Mat_Camping', null, 0x2d3a2e, 0.9),
  kayuApi: mat('Kayu_Api', 'wayang/kayu_rustic.png', 0x5c3d28, 0.95, { tile: 0.4 }),
  batuApi: mat('Batu_Api', null, 0x6e6a64, 0.95),
  apiNyala: glow('Api_Nyala', 0xff6a1a, 3.2, 0xff9a2e),
  baraApi: glow('Bara_Api', 0xff3b00, 2.0, 0x441100),
  metalHitam: mat('Metal_Hitam', null, 0x1e2024, 0.45, { metalness: 0.7 }),
  ringLight: glow('Ring_Light', 0xfff8ee, 2.8, 0xffffff),

  // Display, desks & screens
  dindingBooth: mat('Dinding_Booth', 'booth/dinding_booth.png', 0xffffff, 0.85, { tile: 1.0 }),
  mejaKayu: mat('Meja_Kayu', 'display/peti_kayu.png', 0xd8b48a, 0.75, { tile: 0.6 }),
  kakiMeja: mat('Kaki_Meja', null, 0x22252a, 0.45, { metalness: 0.6 }),
  laptopScreen: glow('Laptop_Screen', 0xdbeafe, 0.75, 0xffffff),
  monitorScreen: glow('Monitor_Screen', 0xe0f2fe, 0.8, 0xffffff),
  hsfScreen: glow('HSF_Screen', 0xfef3c7, 0.8, 0xffffff),
  photoboothScreen: glow('Photobooth_Screen', 0xfce7f3, 0.8, 0xffffff),
  petiKayu: mat('Peti_Kayu', 'display/peti_kayu.png', 0xffffff, 0.85, { tile: 0.5 }),
  batik: mat('Batik_Trenggalek', 'display/batik_trenggalek.png', 0xffffff, 0.85, { doubleSide: true }),
  snackUmkm: mat('Snack_UMKM', 'display/snack_umkm.png', 0xffffff, 0.45),
  wayangProp1: cutout('Wayang_Prop_1', 'display/wayang_prop_1.png'),
  wayangProp2: cutout('Wayang_Prop_2', 'display/wayang_prop_2.png'),
  wayangProp3: cutout('Wayang_Prop_3', 'display/wayang_prop_3.png'),
  rambuMasuk: cutout('Rambu_Masuk', 'booth/rambu_masuk.png', 0.4, 0.1),
  rambuKeluar: cutout('Rambu_Keluar', 'booth/rambu_keluar.png', 0.4, 0.1),
  spinwheel: mat('Spinwheel', 'display/spinwheel.png', 0xffffff, 0.45, { doubleSide: true }),

  // Kerbau ornament & staff chair
  kerbauKulit: mat('Kerbau_Kulit', null, 0x3a3532, 0.85),
  kerbauTanduk: mat('Kerbau_Tanduk', null, 0x1f1d1b, 0.45, { metalness: 0.1 }),
  kerbauHidung: mat('Kerbau_Hidung', null, 0x241f1d, 0.6),
  kerbauMata: glow('Kerbau_Mata', 0xffd27d, 0.9, 0xffe4a0),
  kursiKain: mat('Kursi_Kain', null, 0x2b3648, 0.85),

  // Cartoon Duta Wisata (Kakang & Mbakyu)
  kulitKartun: mat('Kulit_Kartun', null, 0xf2c6a0, 0.75),
  rambutHitam: mat('Rambut_Hitam', null, 0x1b1b1e, 0.8),
  beskapHitam: mat('Beskap_Hitam', null, 0x1f2228, 0.8),
  kebayaPutih: mat('Kebaya_Putih', null, 0xf4f4f6, 0.75),
  selempangHitam: mat('Selempang_Hitam', 'display/selempang.png', 0xffffff, 0.55),
  selempangEmas: mat('Selempang_Emas', null, 0xeab308, 0.4, { metalness: 0.35 }),
  batikPutih: mat('Batik_Putih', 'display/batik_trenggalek.png', 0xe8edf5, 0.85, { tile: 0.4 }),
  bungaMerah: mat('Bunga_Merah', null, 0xdc2626, 0.7),

  // Kelelawar (Goa Lowo Bat icon)
  kelelawarKulit: mat('Kelelawar_Kulit', null, 0x262226, 0.8),
  kelelawarSayap: mat('Kelelawar_Sayap', null, 0x1a181d, 0.48, { doubleSide: true }),
  kelelawarMata: glow('Kelelawar_Mata', 0xff9f40, 1.1, 0xffd280),
  mataPutih: mat('Mata_Putih', null, 0xfafafa, 0.25),
  bibirMerah: mat('Bibir_Merah', null, 0xc2635a, 0.45),

  // Debug
  collider: mat('Collider', null, 0xff00ff, 1),
};

MAT.wayangScreen.userData.texture = 'wayang/wayang_screen.png';
MAT.laptopScreen.userData.texture = 'display/laptop_screen.png';
MAT.monitorScreen.userData.texture = 'display/monitor_extend.png';
MAT.hsfScreen.userData.texture = 'display/hsf_inovasi.png';
MAT.photoboothScreen.userData.texture = 'display/photobooth_online.png';

export function meterUVs(geometry, tile = 1) {
  const tu = typeof tile === 'number' ? tile : tile.u;
  const tv = typeof tile === 'number' ? tile : tile.v;
  geometry.computeBoundingBox();
  const min = geometry.boundingBox.min;
  const pos = geometry.getAttribute('position');
  const nrm = geometry.getAttribute('normal');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) - min.x, y = pos.getY(i) - min.y, z = pos.getZ(i) - min.z;
    const ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i)), az = Math.abs(nrm.getZ(i));
    let a, b;
    if (ay >= ax && ay >= az) { a = x; b = z; }
    else if (ax >= az) { a = z; b = y; }
    else { a = x; b = y; }
    uv[i * 2] = a / tu;
    uv[i * 2 + 1] = 1 - b / tv;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geometry;
}

export function box(name, material, w, h, d, x = 0, y = 0, z = 0, tile = material.userData.tile ?? 1) {
  const g = meterUVs(new THREE.BoxGeometry(w, h, d), tile);
  const m = new THREE.Mesh(g, material);
  m.name = name;
  m.position.set(x, y, z);
  return m;
}

export function boxFromMin(name, material, x0, y0, z0, x1, y1, z1, tile = material.userData.tile ?? 1) {
  return box(name, material, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, tile);
}

// A flat panel facing +Z with exact 0..1 UVs (V flipped for glTF flipY=false so images are right-side-up).
export function posterPlane(name, material, w, h, x = 0, y = 0, z = 0) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  const m = new THREE.Mesh(g, material);
  m.name = name;
  m.position.set(x, y, z);
  return m;
}

export function cylinder(name, material, r, h, x = 0, y = 0, z = 0, segments = 12, tile = material.userData.tile ?? 1) {
  const g = meterUVs(new THREE.CylinderGeometry(r, r, h, segments), tile);
  const m = new THREE.Mesh(g, material);
  m.name = name;
  m.position.set(x, y, z);
  return m;
}

export function collider(name, x0, y0, z0, x1, y1, z1) {
  return boxFromMin(`col_${name}`, MAT.collider, x0, y0, z0, x1, y1, z1, 1);
}

export function anchor(name, x, y, z) {
  const o = new THREE.Object3D();
  o.name = name;
  o.position.set(x, y, z);
  return o;
}

export function merge(name, meshes) {
  const geos = [];
  for (const m of meshes) {
    m.updateMatrix();
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(m.matrix);
    g.deleteAttribute('tangent');
    geos.push(g);
  }
  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  const out = new THREE.Mesh(merged, meshes[0].material);
  out.name = name;
  return out;
}

export function simplify(mesh, ratio = 0.5, error = 0.005) {
  const indexed = mergeVertices(mesh.geometry, 1e-4);
  const pos = indexed.getAttribute('position').array;
  const idx = indexed.getIndex().array;
  const target = Math.max(12, Math.floor((idx.length / 3) * ratio) * 3);
  const [newIdx] = MeshoptSimplifier.simplify(idx, pos, 3, target, error);
  indexed.setIndex(new THREE.BufferAttribute(newIdx, 1));
  mesh.geometry.dispose();
  mesh.geometry = indexed;
  return mesh;
}

export function group(name, ...children) {
  const g = new THREE.Group();
  g.name = name;
  for (const c of children) if (c) g.add(c);
  return g;
}
