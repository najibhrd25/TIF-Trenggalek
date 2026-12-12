import './style.css';
import {
  ACESFilmicToneMapping, Color, DirectionalLight, Fog, HemisphereLight, MeshPhysicalMaterial, PCFShadowMap,
  PerspectiveCamera, Scene, SpotLight, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { assemble } from './viewer/assemble.js';
import { makeColliderHelpers } from './viewer/debug.js';
import { runCheck } from './viewer/report.js';
import { makeZoneLabels } from './viewer/labels.js';
import { PLAYER, createPlayerState, stepPlayer } from './walk/collision.js';
import { createFlashlight, setFlashlight } from './walk/flashlight.js';
import { createGovernor } from './viewer/perf.js';
import { createLampLights, setLamps, refreshShadows } from './viewer/lamps.js';

const app = document.getElementById('app');
const $ = (id) => document.getElementById(id);

const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
app.prepend(renderer.domElement);

const scene = new Scene();
scene.background = new Color(0xedeae2);
scene.fog = new Fog(0xedeae2, 10, 28);

const camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.03, 60);
camera.position.set(1.2, 2.05, 4.5);
scene.add(camera);

const hemi = new HemisphereLight(0xffffff, 0x8d8375, 1.15);
scene.add(hemi);
const keyLight = new DirectionalLight(0xfff5e4, 2.2);
keyLight.position.set(3.2, 6.2, 4.2);
keyLight.target.position.set(0, 1.1, 0);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
Object.assign(keyLight.shadow.camera, { left: -2.8, right: 2.8, top: 3.8, bottom: -2.2, near: 0.5, far: 16 });
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.02;
keyLight.shadow.autoUpdate = false;
scene.add(keyLight, keyLight.target);

const SKY = {
  day: { sky: 0xedeae2, hemi: 1.15, sun: 2.2, sunColor: 0xfff5e4, exposure: 1.0 },
  night: { sky: 0x161922, hemi: 0.25, sun: 0.45, sunColor: 0xaec2ff, exposure: 1.25 },
};
function setNight(on) {
  const s = on ? SKY.night : SKY.day;
  scene.background.set(s.sky);
  scene.fog.color.set(s.sky);
  hemi.intensity = s.hemi;
  keyLight.intensity = s.sun;
  keyLight.color.set(s.sunColor);
  renderer.toneMappingExposure = s.exposure;
}

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.target.set(0, 1.35, 0);
orbit.enableDamping = true;
orbit.maxPolarAngle = Math.PI * 0.495;
orbit.minDistance = 0.6;
orbit.maxDistance = 9;
orbit.update();

// ---- First-person walk mode ----
const pointer = new PointerLockControls(camera, renderer.domElement);
let walking = false;
let player = createPlayerState();
const keys = new Set();
let colliders = [];
let savedOrbit = null;
const modeInfo = $('mode-info');
const crosshair = $('crosshair');
const walkBtn = $('btn-walk');

const flashlight = createFlashlight(camera);
const flashBtn = $('btn-flashlight');
function toggleFlashlight(on = !flashlight.visible) {
  setFlashlight(flashlight, walking && on);
  flashBtn.textContent = `Flashlight: ${flashlight.visible ? 'on' : 'off'} (L)`;
  flashBtn.setAttribute('aria-pressed', String(flashlight.visible));
}
flashBtn.addEventListener('click', () => { toggleFlashlight(); flashBtn.blur(); });

function setMode(walk) {
  walking = walk;
  needsRender = true;
  governor?.reset();
  if (walk) {
    savedOrbit = { pos: camera.position.clone(), target: orbit.target.clone() };
    orbit.enabled = false;
    player = createPlayerState();
    camera.rotation.set(0, 0, 0, 'YXZ');
    camera.position.set(player.position.x, player.position.y + PLAYER.eye, player.position.z);
    modeInfo.textContent = 'Walk (F: orbit) — klik layar untuk melihat, WASD jalan, Shift lari, L senter';
    walkBtn.textContent = 'Kembali ke Orbit (F)';
  } else {
    if (pointer.isLocked) pointer.unlock();
    keys.clear();
    if (savedOrbit) {
      camera.position.copy(savedOrbit.pos);
      orbit.target.copy(savedOrbit.target);
    }
    orbit.enabled = true;
    orbit.update();
    modeInfo.textContent = 'Orbit (F: walk)';
    walkBtn.textContent = 'Masuk First-Person (F)';
  }
  crosshair.hidden = !walk;
  flashBtn.hidden = !walk;
  toggleFlashlight(false);
}

walkBtn.addEventListener('click', () => {
  setMode(!walking);
  if (walking) pointer.lock();
  walkBtn.blur();
});

// Splash screen
const splashEl = $('splash');
$('btn-start').addEventListener('click', () => { splashEl.hidden = true; });
$('btn-start-walk').addEventListener('click', () => {
  splashEl.hidden = true;
  setMode(true);
  pointer.lock();
});

const hotspotEl = $('hotspot');
renderer.domElement.addEventListener('click', () => {
  if (walking && !pointer.isLocked) pointer.lock();
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF' && !e.repeat) { setMode(!walking); return; }
  if (e.code === 'KeyL' && !e.repeat && walking) { toggleFlashlight(); return; }
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
pointer.addEventListener('lock', () => { needsRender = true; });
pointer.addEventListener('unlock', () => { keys.clear(); needsRender = true; });

let needsRender = true;
let governor = null;
orbit.addEventListener('change', () => { needsRender = true; });
let lampsOn = true;
let isNight = false;

function applyShadows() {
  keyLight.shadow.needsUpdate = true;
  if (lamps.length) refreshShadows(lamps);
  needsRender = true;
}

const debug = { colliders: null };
let lamps = [];
let lampCores = [];

const data = await assemble();
scene.add(data.root);
colliders = data.colliders;
lampCores = data.lampCores;
lamps = createLampLights(scene, data.lamps);
setLamps(lamps, lampCores, { on: lampsOn, shadows: false, night: isNight });

debug.colliders = makeColliderHelpers(data.colliders);
scene.add(debug.colliders);

const labelsGroup = makeZoneLabels();
scene.add(labelsGroup);

// Collect waving arms (if any), swaying wayang puppets, spinwheel disc, and switchable theme groups
const wavingArms = [];
const wayangPuppets = [];
let spinwheelDisc = null;
let temaKerbau = null;
let temaGoaLowo = null;
const sorotLights = [];

data.root.traverse((n) => {
  if (n.name === 'tema_kerbau') temaKerbau = n;
  if (n.name === 'tema_gowalowo') temaGoaLowo = n;
  if (n.name && n.name.startsWith('lengan_lambai')) {
    wavingArms.push({ node: n, baseZ: n.rotation.z, phase: wavingArms.length * 1.4 });
  }
  if (n.name && n.name.startsWith('wayang_kulit_grp_')) {
    wayangPuppets.push({ node: n, phase: wayangPuppets.length * 0.9 });
  }
  if (n.name === 'spinwheel_disc') spinwheelDisc = n;
  if (n.isMesh) {
    if (n.name.includes('kerbau_kulit') || n.name.includes('kelelawar_kulit')) {
      n.material = new MeshPhysicalMaterial({
        color: n.material.color, roughness: 0.82, metalness: 0.0, sheen: 0.55, sheenRoughness: 0.75, sheenColor: new Color(0x666666),
      });
    } else if (n.name.includes('kerbau_tanduk') || n.name.includes('kelelawar_sayap')) {
      n.material = new MeshPhysicalMaterial({
        color: n.material.color, roughness: 0.42, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.38,
      });
    } else if (n.name.includes('kerbau_hidung')) {
      n.material = new MeshPhysicalMaterial({
        color: n.material.color, roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.15,
      });
    } else if (n.name.includes('kerbau_mata') || n.name.includes('kelelawar_mata')) {
      n.material = new MeshPhysicalMaterial({
        color: 0x1a1208, emissive: new Color(0xffb84d), emissiveIntensity: 0.45, roughness: 0.05, clearcoat: 1.0, ior: 1.376,
      });
    } else if (n.name.startsWith('human_skin')) {
      n.material = new MeshPhysicalMaterial({
        color: n.material.color, roughness: 0.5, metalness: 0.0, sheen: 0.3, sheenRoughness: 0.7, sheenColor: new Color(0xffd1b3), clearcoat: 0.15, clearcoatRoughness: 0.4,
      });
    } else if (n.name.startsWith('mata_putih')) {
      n.material = new MeshPhysicalMaterial({
        color: 0xfafafa, roughness: 0.04, clearcoat: 1.0, ior: 1.376,
      });
    }
  }
  if (n.name === 'anchor_sorot') {
    const pos = n.getWorldPosition(new Vector3());
    const spot = new SpotLight(0xffe0a8, 3.2, 4.0, Math.PI / 4, 0.45, 1.5);
    spot.position.copy(pos);
    spot.target.position.set(pos.x, pos.y - 0.36, pos.z - 0.24);
    scene.add(spot, spot.target);
    sorotLights.push(spot);
  }
});

// Default theme: Pantai Kebo (Kerbau). Toggle button switches instantly between Kerbau & Goa Lowo (Kelelawar).
let currentTheme = 'kerbau';
function applyTheme(theme) {
  currentTheme = theme;
  if (temaKerbau) temaKerbau.visible = theme === 'kerbau';
  if (temaGoaLowo) temaGoaLowo.visible = theme === 'gowalowo';
  const btn = $('btn-theme');
  if (btn) btn.textContent = theme === 'kerbau' ? 'Tema: Pantai Kebo (Kerbau)' : 'Tema: Goa Lowo (Kelelawar)';
  needsRender = true;
}
applyTheme('kerbau');
$('btn-theme').addEventListener('click', () => {
  applyTheme(currentTheme === 'kerbau' ? 'gowalowo' : 'kerbau');
  $('btn-theme').blur();
});

runCheck(data, $('check'));

$('opt-labels').addEventListener('change', (e) => {
  labelsGroup.visible = e.target.checked;
  needsRender = true;
});
$('opt-colliders').addEventListener('change', (e) => { if (debug.colliders) debug.colliders.visible = e.target.checked; needsRender = true; });
$('opt-night').addEventListener('change', (e) => {
  isNight = e.target.checked;
  setNight(isNight);
  setLamps(lamps, lampCores, { on: lampsOn, shadows: false, night: isNight });
  for (const s of sorotLights) s.intensity = isNight ? 8.5 : 3.2;
  needsRender = true;
});
$('opt-lamps').addEventListener('change', (e) => {
  lampsOn = e.target.checked;
  setLamps(lamps, lampCores, { on: lampsOn, shadows: false, night: isNight });
  needsRender = true;
});

applyShadows();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  needsRender = true;
});

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (walking) {
    const forward = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const right = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    player = stepPlayer(player, { forward, right, jump: keys.has('Space'), run: keys.has('ShiftLeft') || keys.has('ShiftRight'), yaw: camera.rotation.y }, colliders, dt);
    camera.position.set(player.position.x, player.position.y + PLAYER.eye, player.position.z);
    needsRender = true;
  } else {
    if (orbit.update()) needsRender = true;
  }
  if (wavingArms.length || wayangPuppets.length || spinwheelDisc) {
    for (const w of wavingArms) w.node.rotation.z = w.baseZ + Math.sin(now * 0.0055 + w.phase) * 0.28;
    for (const p of wayangPuppets) p.node.rotation.z = Math.sin(now * 0.002 + p.phase) * 0.045;
    if (spinwheelDisc) spinwheelDisc.rotation.z = now * 0.0008;
    needsRender = true;
  }
  if (!needsRender) return;
  needsRender = false;
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
