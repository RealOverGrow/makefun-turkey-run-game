// The run itself: where the turkey is, what is coming at it, and how the
// farmer closes in. The world scrolls left while the turkey holds its
// ground; traps and corn spawn ahead, drift past, and are forgotten.
import {
  BASE_SPEED,
  CORN_POINTS,
  DISTANCE_POINTS_PER_METRE,
  ESCAPE_DISTANCE,
  FARMER_CATCH_UP,
  LANE_COUNT,
  LIVES,
  MAX_SPEED,
  MERCY_FRAMES,
  SPEED_PER_METRE,
} from './config.js';

export const EVENT_CORN = 'corn';
export const EVENT_HIT = 'hit';
export const EVENT_OVER = 'over';
export const EVENT_ESCAPED = 'escaped';

const TRAP_KINDS = ['hay', 'fence', 'oven', 'knife'];
// Which traps the turkey can jump over (low) and which it must dodge by lane.
const JUMPABLE = new Set(['hay', 'fence']);

export function createWorld(random) {
  const state = {
    running: false,
    over: false,
    escaped: false,
    paused: false,
    lane: 1,
    jump: 0,
    jumpVelocity: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    mercy: 0,
    farmerGap: 190,
    traps: [],
    corns: [],
    spawned: 0,
    time: 0,
  };

  function speed() {
    return Math.min(MAX_SPEED, BASE_SPEED + state.distance * SPEED_PER_METRE);
  }

  function reset() {
    state.running = true;
    state.over = false;
    state.escaped = false;
    state.paused = false;
    state.lane = 1;
    state.jump = 0;
    state.jumpVelocity = 0;
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.mercy = 0;
    state.farmerGap = 190;
    state.traps = [];
    state.corns = [];
    state.spawned = 0;
    state.time = 0;
  }

  function spawnAhead(x) {
    const kind = random.pick(TRAP_KINDS);
    const lane = random.int(LANE_COUNT);
    state.traps.push({ kind, lane, x, w: kind === 'oven' ? 64 : 52, passed: false });
    // Corn often trails a trap in a free lane, so a dodge can still pay.
    if (random.chance(0.6)) {
      const cornLane = (lane + 1 + random.int(LANE_COUNT - 1)) % LANE_COUNT;
      state.corns.push({ lane: cornLane, x: x + random.range(90, 180) });
    }
    state.spawned += 1;
  }

  // One fixed step: move the world, the turkey's jump, and check collisions.
  // Returns the events of this step (corn, hit, over, escaped) for sounds.
  function update(actions, width) {
    const events = [];
    if (!state.running || state.over || state.paused) return events;
    state.time += 1;
    if (state.mercy > 0) state.mercy -= 1;

    if (actions.includes('up')) state.lane = Math.max(0, state.lane - 1);
    if (actions.includes('down')) state.lane = Math.min(LANE_COUNT - 1, state.lane + 1);
    if (actions.includes('jump') && state.jump === 0) state.jumpVelocity = -560;

    // Gravity on the turkey's jump, in pixels per second squared.
    state.jumpVelocity += 1500 * (1 / 60);
    state.jump += state.jumpVelocity * (1 / 60);
    if (state.jump >= 0) {
      state.jump = 0;
      state.jumpVelocity = 0;
    }

    const step = speed() * (1 / 60);
    state.distance += step / 24;
    state.score += step / 24 * DISTANCE_POINTS_PER_METRE;

    // Keep a trap coming roughly every 420 to 700 px of road.
    const lastX = state.traps.length > 0 ? state.traps[state.traps.length - 1].x : width;
    if (lastX < width) spawnAhead(width + random.range(60, 260));

    const turkeyX = 140;
    for (const trap of state.traps) {
      trap.x -= step;
      if (!trap.passed && trap.x + trap.w < turkeyX) {
        trap.passed = true;
        state.score += 10;
      }
      const inLane = trap.lane === state.lane;
      const overlapping = trap.x < turkeyX + 34 && trap.x + trap.w > turkeyX - 34;
      const lowEnough = JUMPABLE.has(trap.kind) && -state.jump > 46;
      if (inLane && overlapping && !lowEnough && state.mercy === 0) {
        state.lives -= 1;
        state.mercy = MERCY_FRAMES;
        state.farmerGap -= FARMER_CATCH_UP;
        events.push(EVENT_HIT);
        if (state.lives <= 0) {
          state.over = true;
          state.running = false;
          events.push(EVENT_OVER);
        }
      }
    }
    state.traps = state.traps.filter((t) => t.x + t.w > -80);

    for (const corn of state.corns) {
      corn.x -= step;
      const inLane = corn.lane === state.lane;
      const near = Math.abs(corn.x - turkeyX) < 36 && -state.jump < 60;
      if (inLane && near) {
        corn.eaten = true;
        state.score += CORN_POINTS;
        events.push(EVENT_CORN);
      }
    }
    state.corns = state.corns.filter((c) => !c.eaten && c.x > -40);

    // The farmer gains a little whenever the turkey slows down to dodge:
    // he only ever gets closer on a hit, so a clean run keeps him at bay.
    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      state.over = true;
      state.running = false;
      events.push(EVENT_ESCAPED);
    }
    return events;
  }

  return { state, reset, speed, spawnAhead, update };
}
