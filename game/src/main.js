// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between five screens: title, play, paused, caught and escaped.
//
// ?seed=N fixes the run's traps. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CORN, EVENT_ESCAPED, EVENT_HIT, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

// Tiny WebAudio bleeps, made on the spot: no sound files, no network.
let audio = null;
function beep(freq, ms, type = 'sine', gain = 0.08) {
  try {
    audio = audio ?? new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.value = gain;
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + ms / 1000);
  } catch {
    // Silence is fine: the game never needs sound to play.
  }
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

let screen = SCREEN_TITLE;
let best = readBest();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const frameSeconds = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += frameSeconds;
    const actions = input.take();
    if (screen === SCREEN_TITLE && (actions.includes(ACTION_CONFIRM) || actions.includes(ACTION_JUMP))) {
      world.reset();
      screen = SCREEN_PLAY;
      status.textContent = 'Run! Dodge the traps and reach the forest.';
      beep(523, 120, 'triangle');
    } else if (screen === SCREEN_PLAY) {
      if (actions.includes(ACTION_PAUSE)) {
        world.state.paused = true;
        screen = SCREEN_PAUSED;
      }
    } else if (screen === SCREEN_PAUSED) {
      if (actions.includes(ACTION_PAUSE) || actions.includes(ACTION_CONFIRM)) {
        world.state.paused = false;
        screen = SCREEN_PLAY;
      }
    } else if (screen === SCREEN_OVER || screen === SCREEN_ESCAPED) {
      if (actions.includes(ACTION_CONFIRM) || actions.includes(ACTION_RESTART) || actions.includes(ACTION_JUMP)) {
        world.reset();
        screen = SCREEN_PLAY;
      }
    }
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (screen === SCREEN_PLAY) {
        const events = world.update(actions, canvas.clientWidth);
        for (const event of events) {
          if (event === EVENT_CORN) beep(880, 90, 'sine');
          else if (event === EVENT_HIT) beep(160, 200, 'sawtooth', 0.12);
          else if (event === EVENT_OVER) {
            screen = SCREEN_OVER;
            status.textContent = 'Caught! Press Enter to run again.';
            beep(220, 300, 'sawtooth', 0.12);
          } else if (event === EVENT_ESCAPED) {
            screen = SCREEN_ESCAPED;
            status.textContent = 'Escaped! The turkey made it to the forest.';
            beep(523, 120, 'triangle');
            setTimeout(() => beep(784, 180, 'triangle'), 140);
          }
        }
      }
    }
    if (world.state.over && screen === SCREEN_PLAY) {
      screen = world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER;
    }
    const score = Math.floor(world.state.score);
    if (score > best) {
      best = score;
      saveBest(best);
    }
    renderer.draw(world.state, screen, best);
    requestAnimationFrame(frame);
  }
  // A hidden tab pauses the run on its own: the farmer does not catch a
  // turkey whose player looked away.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      world.state.paused = true;
      screen = SCREEN_PAUSED;
    }
  });
  requestAnimationFrame(frame);
}
