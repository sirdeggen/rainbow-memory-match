// A wooden tile's turn: it is a plate with inertia, lifted off the table,
// then set down. Gravity and a soft bounce live here because a card hinge
// spins out of the screen, which a top-down physics world does not do.
// Frames are capped so a hitch cannot fling the tile.

import { clampFrame } from '../../kit/motion.js';

/** px/s^2. Strong enough to land, gentle enough to see. */
export const TILE_GRAVITY = 2600;

const SPRING = 148;
const DAMP = 13.2;
const TILT_SPRING = 64;
const TILT_DAMP = 8.5;
const REST = 0.24;

export function createTile({ angle = 0, y = 0, tilt = 0 } = {}) {
  return {
    angle,
    omega: 0,
    y,
    vy: 0,
    tilt,
    spin: 0,
  };
}

/** A finger turns the tile toward face-up (`true`) or face-down. */
export function flick(tile, up) {
  const target = up ? 180 : 0;
  const dir = Math.sign(target - tile.angle) || (up ? 1 : -1);
  tile.omega = dir * 210;
  tile.vy = -460;
  tile.spin = -dir * 28;
}

/** A tap that does not turn the tile. It rocks and sits back down. */
export function nudgeTile(tile) {
  tile.spin = 150;
  tile.vy = Math.min(tile.vy, -120);
}

export function snapTile(tile, up) {
  tile.angle = up ? 180 : 0;
  tile.omega = 0;
  tile.y = 0;
  tile.vy = 0;
  tile.tilt = 0;
  tile.spin = 0;
}

/**
 * Advance one capped frame. `up` is the face we are turning toward.
 * Returns the tile.
 */
export function stepTile(tile, up, dtMs) {
  const dt = clampFrame(dtMs) / 1000;
  if (dt === 0) return tile;
  const target = up ? 180 : 0;
  const err = target - tile.angle;
  tile.omega += (err * SPRING - tile.omega * DAMP) * dt;
  tile.angle += tile.omega * dt;

  if (tile.y < 0 || tile.vy < -1) {
    tile.vy += TILE_GRAVITY * dt;
    tile.y += tile.vy * dt;
  }
  if (tile.y > 0) {
    tile.y = 0;
    if (tile.vy > 36) tile.vy = -tile.vy * REST;
    else tile.vy = 0;
  }

  tile.spin += (-tile.tilt * TILT_SPRING - tile.spin * TILT_DAMP) * dt;
  tile.tilt += tile.spin * dt;
  return tile;
}

export function isSettled(tile, up) {
  const target = up ? 180 : 0;
  return Math.abs(tile.angle - target) < 0.8
    && Math.abs(tile.omega) < 8
    && tile.y > -0.6
    && Math.abs(tile.vy) < 18
    && Math.abs(tile.tilt) < 0.6
    && Math.abs(tile.spin) < 8;
}

/** Downward speed at the moment the tile meets the table, otherwise 0. */
export function landedSpeed(beforeY, beforeVy, tile) {
  if (beforeY < -0.5 && tile.y === 0 && beforeVy > 48) return beforeVy;
  return 0;
}
