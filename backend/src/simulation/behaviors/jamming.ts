import { Point } from '../simulation.types';
import { RunState } from '../run-state';
import { pointOnRoute } from '../route';
import { ScenarioBehavior } from './behavior';
import { distance, finishIfArrived, flyAlongRoute } from './helpers';

const JAMMER_ON_AT = 0.25;
const JAMMER_RANGE = 200;
const JAMMER_DEAD_ZONE = 60;
const LOST_BELOW = 10;
const HOP_FLOOR = 60;
const CRASH_AFTER_TICKS = 40;
const DRIFT_SPEED = 4;
const WIND_PUSH = 0.15;

const routeMid = pointOnRoute(0.55);
const JAMMER_POS: Point = { x: routeMid.x + 20, y: routeMid.y - 75 };

function signalStrength(dronePos: Point): number {
  const d = distance(dronePos, JAMMER_POS);
  const strength = ((d - JAMMER_DEAD_ZONE) / (JAMMER_RANGE - JAMMER_DEAD_ZONE)) * 100;
  return Math.min(100, Math.max(0, strength));
}

function applyJamming(run: RunState, signal: number): void {
  run.linkStrength = signal;
  run.alert = signal < 60;
  run.message = signal < 60 ? 'Jammer detected — control signal fading' : 'Jammer active nearby';

  if (signal < LOST_BELOW) {
    run.status = 'lost';
    run.linkStrength = 0;
    run.message = 'SIGNAL LOST — drone is off the radar';
    const ahead = pointOnRoute(run.progress + 0.02);
    const len = distance(run.truePos, ahead) || 1;
    run.drift = {
      x: ((ahead.x - run.truePos.x) / len) * DRIFT_SPEED,
      y: ((ahead.y - run.truePos.y) / len) * DRIFT_SPEED,
    };
  }
}

function driftUncontrolled(run: RunState): void {
  if (!run.drift) return;
  run.lostTicks++;
  run.drift.y += WIND_PUSH;
  run.truePos = { x: run.truePos.x + run.drift.x, y: run.truePos.y + run.drift.y };
  run.linkStrength = 0;
  run.latencyMs = 0;

  if (run.lostTicks >= CRASH_AFTER_TICKS) {
    run.status = 'crashed';
    run.message = 'Drone came down outside the field — mission failed';
    run.done = true;
  }
}

function applyFrequencyHopping(run: RunState, signal: number): void {
  if (signal < HOP_FLOOR) {
    run.defenseActive = true;
    run.linkStrength = HOP_FLOOR + 5 * Math.sin(run.tick);
    run.message = 'Frequency hopping — moving to channels the jammer cannot reach';
  } else {
    run.defenseActive = false;
    run.linkStrength = signal;
    run.message = signal < 100 ? 'Jammer active nearby — link holding' : 'On route — spraying the field';
  }
}

export const jammingBehavior: ScenarioBehavior = {
  setup(run) {
    run.threats.push({ kind: 'jammer', pos: JAMMER_POS, range: JAMMER_RANGE, active: false });
  },

  step(run) {
    if (run.status === 'lost') {
      driftUncontrolled(run);
      return;
    }

    flyAlongRoute(run);

    const jammer = run.threats.find((t) => t.kind === 'jammer');
    if (!jammer) return;
    if (!jammer.active && run.progress >= JAMMER_ON_AT) jammer.active = true;

    if (!jammer.active) {
      run.linkStrength = 100;
      run.message = 'On route — spraying the field';
    } else if (run.mode === 'defense') {
      applyFrequencyHopping(run, signalStrength(run.truePos));
    } else {
      applyJamming(run, signalStrength(run.truePos));
    }

    run.latencyMs = Math.round(40 + (100 - run.linkStrength) * 4);

    if (run.status === 'flying') {
      finishIfArrived(
        run,
        run.mode === 'defense' ? 'Arrived at B — jamming defeated by frequency hopping' : 'Arrived at B',
      );
    }
  },
};