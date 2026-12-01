import { Point } from '../simulation.types';
import { RunState } from '../run-state';
import { pointOnRoute } from '../route';
import { PROGRESS_PER_TICK } from '../constants';

export function flyAlongRoute(run: RunState, speed = 1): void {
  run.progress = Math.min(1, run.progress + PROGRESS_PER_TICK * speed);
  run.truePos = pointOnRoute(run.progress);
  run.perceivedPos = run.truePos;
}

export function finishIfArrived(run: RunState, message: string): void {
  if (run.progress >= 1) {
    run.status = 'arrived';
    run.message = message;
    run.done = true;
  }
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}