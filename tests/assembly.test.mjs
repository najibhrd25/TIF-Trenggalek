import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readModel } from '../tools/lib/glb-reader.mjs';
import { loadManifest } from '../tools/build-models.mjs';
import { checkAssembly } from '../src/assembly/check.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('3m x 3m Tenda Kerucut TIF booth assembly has no errors', () => {
  const manifest = loadManifest();
  const instances = [];
  const parts = {};
  for (const area of manifest.areas) {
    for (const inst of readModel(path.join(ROOT, 'public/model', `${area}.glb`))) {
      instances.push({ id: inst.id, component: inst.id, matrix: inst.matrix });
      parts[inst.id] = { anchors: inst.anchors, meshes: inst.meshes };
    }
  }
  const report = checkAssembly({ instances, parts, manifest });
  assert.equal(report.groundErrors.length, 0, `Ground errors: ${report.groundErrors.length}`);
  assert.equal(report.overlaps.length, 0, `Overlaps: ${report.overlaps.map((o) => `${o.a} vs ${o.b}`).join('; ')}`);
  assert.equal(report.ok, true);
  assert.equal(instances.length, manifest.instances.length);
});
