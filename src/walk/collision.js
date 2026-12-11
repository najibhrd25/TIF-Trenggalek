// Pure first-person physics for exploring the 2.5m x 2.5m booth.
import { Vector3 } from 'three';

export const PLAYER = {
  radius: 0.18,
  eye: 1.62,
  height: 1.72,
  stepUp: 0.25,
  walk: 1.8,
  run: 3.2,
  gravity: 22,
  jump: 5.5,
  voidY: -5,
};
export const SPAWN = { x: 0, y: 0, z: 3.10 }; // in front of the 3m x 3m Tenda Kerucut, facing -Z

export function createPlayerState(spawn = SPAWN) {
  return { position: new Vector3(spawn.x, spawn.y, spawn.z), velocity: new Vector3(), onGround: false };
}

function footprintHits(b, cx, cz, r) {
  const px = Math.max(b.min.x, Math.min(cx, b.max.x));
  const pz = Math.max(b.min.z, Math.min(cz, b.max.z));
  const dx = cx - px, dz = cz - pz;
  return dx * dx + dz * dz < r * r;
}

function pushOut(pos, b, r) {
  const px = Math.max(b.min.x, Math.min(pos.x, b.max.x));
  const pz = Math.max(b.min.z, Math.min(pos.z, b.max.z));
  let dx = pos.x - px, dz = pos.z - pz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return;
  if (d2 > 1e-12) {
    const d = Math.sqrt(d2);
    pos.x = px + (dx / d) * r;
    pos.z = pz + (dz / d) * r;
  } else {
    const l = pos.x - b.min.x, rr = b.max.x - pos.x, f = pos.z - b.min.z, bk = b.max.z - pos.z;
    const m = Math.min(l, rr, f, bk);
    if (m === l) pos.x = b.min.x - r;
    else if (m === rr) pos.x = b.max.x + r;
    else if (m === f) pos.z = b.min.z - r;
    else pos.z = b.max.z + r;
  }
}

function resolveHorizontal(pos, colliders) {
  const { radius, stepUp, height } = PLAYER;
  for (let iter = 0; iter < 3; iter++) {
    for (const b of colliders) {
      if (b.max.y <= pos.y + stepUp) continue;
      if (b.min.y >= pos.y + height) continue;
      pushOut(pos, b, radius);
    }
  }
}

function groundHeight(pos, colliders, limitY) {
  let best = -Infinity;
  for (const b of colliders) {
    if (b.max.y > limitY || b.max.y <= best) continue;
    if (footprintHits(b, pos.x, pos.z, PLAYER.radius * 0.9)) best = b.max.y;
  }
  return best;
}

export function stepPlayer(state, input, colliders, dt) {
  const pos = state.position.clone();
  const vel = state.velocity.clone();
  let onGround = state.onGround;

  const sy = Math.sin(input.yaw), cy = Math.cos(input.yaw);
  let mx = -sy * input.forward + cy * input.right;
  let mz = -cy * input.forward - sy * input.right;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  const speed = input.run ? PLAYER.run : PLAYER.walk;

  const dist = Math.hypot(mx, mz) * speed * dt;
  const n = Math.max(1, Math.ceil(dist / 0.08));
  for (let i = 0; i < n; i++) {
    pos.x += (mx * speed * dt) / n;
    pos.z += (mz * speed * dt) / n;
    resolveHorizontal(pos, colliders);
    if (onGround) {
      const g = groundHeight(pos, colliders, pos.y + PLAYER.stepUp);
      if (g > pos.y) pos.y = g;
    }
  }

  if (input.jump && onGround) { vel.y = PLAYER.jump; onGround = false; }
  vel.y -= PLAYER.gravity * dt;
  let newY = pos.y + vel.y * dt;
  const wasGround = onGround;
  const g = groundHeight(pos, colliders, pos.y + PLAYER.stepUp);
  if (vel.y <= 0 && g > -Infinity && newY <= g) {
    pos.y = g; vel.y = 0; onGround = true;
  } else if (wasGround && vel.y <= 0 && g > -Infinity && pos.y - g <= PLAYER.stepUp && newY <= g + 1e-6) {
    pos.y = g; vel.y = 0; onGround = true;
  } else {
    pos.y = newY; onGround = false;
  }

  if (pos.y < PLAYER.voidY) return createPlayerState();
  return { position: pos, velocity: vel, onGround };
}
