import { Point } from '../simulation.types';
import { RunState } from '../run-state';
import { pointOnRoute } from '../route';
import { M_PER_PX } from '../constants';
import { ScenarioBehavior } from './behavior';
import { finishIfArrived, flyAlongRoute } from './helpers';

const SPOOF_ON_AT = 0.3;
const SPOOFER_RANGE = 140;
const DRAG: Point = { x: -60, y: 200 };
const DETECT_METERS = 6;
const RECOVERY = 0.85;
const DETECTION_MESSAGE_TICKS = 15;

const spoofStart = pointOnRoute(SPOOF_ON_AT);
const SPOOFER_POS: Point = { x: spoofStart.x - 10, y: spoofStart.y + 70 };

function metres(offset: Point): number {
  return Math.hypot(offset.x, offset.y) * M_PER_PX;
}

function growDrag(run: RunState): void {
  const u = (run.progress - SPOOF_ON_AT) / (1 - SPOOF_ON_AT);
  const k = Math.min(1, Math.max(0, u)) ** 2;
  run.offset = { x: DRAG.x * k, y: DRAG.y * k };
}

function shrinkDrag(run: RunState): void {
  run.offset = { x: run.offset.x * RECOVERY, y: run.offset.y * RECOVERY };
}

export const gpsSpoofingBehavior: ScenarioBehavior = {
  setup(run) {
    run.threats.push({ kind: 'spoofer', pos: SPOOFER_POS, range: SPOOFER_RANGE, active: false });
    run.perceivedLabel = 'what the drone thinks (fake GPS)';
  },

  step(run) {
    flyAlongRoute(run);
    const routePos = run.truePos;

    const spoofer = run.threats.find((t) => t.kind === 'spoofer');
    if (!spoofer) return;
    if (!spoofer.active && run.progress >= SPOOF_ON_AT) spoofer.active = true;

    const caught = run.detectedAt !== null;

    if (spoofer.active && !caught) growDrag(run);

    if (run.mode === 'defense' && spoofer.active && !caught && metres(run.offset) > DETECT_METERS) {
      run.detectedAt = run.tick;
      run.defenseActive = true;
      run.alert = false;
      run.message = `Spoofing detected - GPS disagrees with IMU + camera by ${metres(run.offset).toFixed(0)} m`;
    } else if (caught) {
      shrinkDrag(run);
      if (run.tick - (run.detectedAt ?? 0) >= DETECTION_MESSAGE_TICKS) {
        run.message =
          metres(run.offset) > 0.5
            ? 'GPS rejected - steering back using IMU + camera'
            : 'Back on route - navigating without GPS';
      }
    } else if (spoofer.active) {
      const off = metres(run.offset);
      run.alert = off >= 3;
      run.message =
        off < 3
          ? 'GPS spoofer broadcasting fake satellite signals'
          : `GPS says "on route" - drone is really ${off.toFixed(0)} m off course`;
    } else {
      run.message = 'On route - spraying the field';
    }

    run.truePos = { x: routePos.x + run.offset.x, y: routePos.y + run.offset.y };
    run.perceivedPos = run.detectedAt !== null ? run.truePos : routePos;
    run.linkStrength = 100;

    finishIfArrived(
      run,
      run.mode === 'defense'
        ? 'Arrived at the real B - spoofing defeated by sensor cross-check'
        : `Drone reports "arrived at B" - it is really ${metres(run.offset).toFixed(0)} m away, spraying the wrong field`,
    );
  },
};