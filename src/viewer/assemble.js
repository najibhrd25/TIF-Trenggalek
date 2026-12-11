// Loads public/model/<area>.glb and prepares colliders, lamps, and GPU instancing.
import { Box3, Group, InstancedMesh, Matrix4, Vector3 } from 'three';
import { chunkBigMeshes } from './chunk.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import manifest from '../assembly/manifest.json';

function analyse(inst) {
  inst.updateMatrixWorld(true);
  const toLocal = new Matrix4().copy(inst.matrixWorld).invert();
  const anchors = {};
  const meshes = [];
  inst.traverse((node) => {
    if (node === inst) return;
    const m = toLocal.clone().multiply(node.matrixWorld);
    if (node.name && node.name.startsWith('anchor_')) anchors[node.name] = m;
    if (node.isMesh) {
      const g = node.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      meshes.push({ name: node.name, matrix: m, min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() });
    }
  });
  return { anchors, meshes };
}

export async function assemble() {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const loadErrors = [];
  const root = new Group();
  root.name = 'booth_trenggalek';
  const instanceGroups = [];
  const instances = [];
  const parts = {};

  const scenes = await Promise.all(
    manifest.areas.map(async (area) => {
      const src = `model/${area}.glb`;
      try {
        return { area, scene: (await loader.loadAsync(import.meta.env.BASE_URL + src)).scene };
      } catch (e) {
        loadErrors.push(`${area} (${src}): ${e?.message ?? e}`);
        return null;
      }
    }),
  );

  for (const s of scenes) {
    if (!s) continue;
    s.scene.name = s.area;
    root.add(s.scene);
    for (const inst of [...s.scene.children]) {
      inst.userData = { ...inst.userData, id: inst.name, area: s.area, placeholder: !!inst.userData.placeholder };
      instanceGroups.push(inst);
    }
  }
  root.updateMatrixWorld(true);

  for (const inst of instanceGroups) {
    parts[inst.name] = analyse(inst);
    instances.push({ id: inst.name, component: inst.name, matrix: inst.matrixWorld.clone() });
    inst.userData.component = inst.name;
  }

  const chunks = chunkBigMeshes(root);

  const colliders = [];
  root.traverse((n) => {
    if (!n.isMesh) return;
    if (n.name.startsWith('col_')) {
      n.visible = false;
      n.geometry.computeBoundingBox();
      colliders.push(new Box3().copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld));
    } else {
      n.castShadow = n.userData.castShadow !== false;
      n.receiveShadow = !n.userData.bigMesh;
    }
  });

  const lamps = [];
  root.traverse((n) => {
    if (!/^anchor_cahaya(_\d+)?$/.test(n.name)) return;
    let inst = n;
    while (inst.parent && inst.parent.parent !== root) inst = inst.parent;
    lamps.push({ id: inst.name, position: n.getWorldPosition(new Vector3()) });
  });

  const lampCores = [];
  root.traverse((n) => { if (n.isMesh && n.name.startsWith('lampu_cahaya')) lampCores.push(n); });

  return { manifest, root, instanceGroups, instances, solveErrors: [], parts, colliders, loadErrors, instanced: { replaced: 0, drawn: 0 }, lamps, lampCores, chunks };
}
