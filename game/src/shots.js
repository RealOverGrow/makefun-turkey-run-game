// Staging for screenshots: ?shot=start|play|end (with &seed=N) paints one
// fixed scene instead of running the loop, twice, then sets
// window.__shotReady so the screenshot tool knows the frame is done.
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  if (name === 'start') {
    return { screen: SCREEN_TITLE, best: 1250 };
  }
  if (name === 'play') {
    // A busy mid-run: the turkey mid-jump over a hay bale, an oven ahead,
    // corn in the next lane, the farmer closing in.
    world.reset();
    world.state.distance = 640;
    world.state.score = 1230;
    world.state.lives = 2;
    world.state.farmerGap = 96;
    world.state.traps = [
      { kind: 'hay', lane: 1, x: 260, w: 52, passed: false },
      { kind: 'oven', lane: 0, x: 620, w: 64, passed: false },
      { kind: 'knife', lane: 2, x: 880, w: 52, passed: false },
    ];
    world.state.corns = [
      { lane: 0, x: 420 },
      { lane: 2, x: 700 },
    ];
    world.state.jump = -40;
    world.state.jumpVelocity = -200;
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'end') {
    world.reset();
    world.state.distance = 812;
    world.state.score = 1640;
    world.state.lives = 0;
    world.state.over = true;
    return { screen: SCREEN_OVER, best: 1640 };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}

export function stageEscapedShot(world) {
  world.reset();
  world.state.distance = 1000;
  world.state.score = 2310;
  world.state.escaped = true;
  world.state.over = true;
  return { screen: SCREEN_ESCAPED, best: 2310 };
}

// The screenshots the kit asks for: title, a run in play, and the end.
export const SHOT_NAMES = ['start', 'play', 'end'];
