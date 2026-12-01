import { RunState } from '../run-state';

export interface ScenarioBehavior {
  setup(run: RunState): void;
  step(run: RunState): void;
}