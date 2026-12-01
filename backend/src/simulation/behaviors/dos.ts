import { Point } from '../simulation.types';
import { RunState } from '../run-state';
import { pointOnRoute } from '../route';
import { TICK_MS } from '../constants';
import { ScenarioBehavior } from './behavior';
import { finishIfArrived, flyAlongRoute } from './helpers';

const FLOOD_ON_AT = 0.35;
const ATTACKER_RANGE = 110;
const STALL_TICKS = 15;
const MAX_LATENCY_MS = 4000;
const LANDING_AFTER_TICKS = 60;
const RTL_AT_TICKS = 30;

const floodStart = pointOnRoute(0.45);
const ATTACKER_POS: Point = { x: floodStart.x - 30, y: floodStart.y + 95 };

function operatorView(run: RunState): Point {
  const lagTicks = Math.round(run.latencyMs / TICK_MS);
  const index = Math.max(0, run.history.length - 1 - lagTicks);
  return run.history[index] ?? run.truePos;
}

function applyFlood(run: RunState): void {
  run.stallTicks++;
  const speed = Math.max(0, 1 - run.stallTicks / STALL_TICKS);
  flyAlongRoute(run, speed);

  run.latencyMs = Math.round(Math.min(MAX_LATENCY_MS, 40 + run.stallTicks * 120));
  run.linkStrength = Math.max(5, 100 - run.stallTicks * 6);
  run.alert = true;

  if (speed > 0) {
    run.message = 'Packet flood — flight controller overloaded, commands lagging';
  } else if (run.stallTicks < RTL_AT_TICKS) {
    run.message = 'Drone frozen mid-air - not responding to commands';
  } else {
    run.message = 'Operator sent RETURN HOME - command never acknowledged';
  }

  if (run.stallTicks >= LANDING_AFTER_TICKS) {
    run.status = 'crashed';
    run.message = 'Battery drained while hovering - forced landing mid-field';
    run.done = true;
  }
}

function applyFiltering(run: RunState): void {
  flyAlongRoute(run);
  run.defenseActive = true;
  run.latencyMs = 40 + Math.round(15 + 15 * Math.sin(run.tick));
  run.linkStrength = 100;
  run.message = 'Rate limiting + MAVLink 2 signing - fake packets dropped';
}

export const dosBehavior: ScenarioBehavior = {
  setup(run) {
    run.threats.push({ kind: 'attacker', pos: ATTACKER_POS, range: ATTACKER_RANGE, active: false });
    run.perceivedLabel = "operator's screen (delayed)";
  },

  step(run) {
    const attacker = run.threats.find((t) => t.kind === 'attacker');
    if (!attacker) return;
    if (!attacker.active && run.progress >= FLOOD_ON_AT) attacker.active = true;

    if (!attacker.active) {
      flyAlongRoute(run);
      run.message = 'On route - spraying the field';
    } else if (run.mode === 'defense') {
      applyFiltering(run);
    } else {
      applyFlood(run);
    }

    run.history.push(run.truePos);
    run.perceivedPos = run.mode === 'defense' ? run.truePos : operatorView(run);

    if (run.status === 'flying') {
      finishIfArrived(
        run,
        run.mode === 'defense' ? 'Arrived at B - packet flood blocked' : 'Arrived at B',
      );
    }
  },
};