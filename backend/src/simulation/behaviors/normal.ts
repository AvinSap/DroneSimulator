import { ScenarioBehavior } from './behavior';
import { finishIfArrived, flyAlongRoute } from './helpers';

export const normalBehavior: ScenarioBehavior = {
  setup() {},

  step(run) {
    flyAlongRoute(run);
    run.linkStrength = 100;
    run.message = 'On route — spraying the field';
    finishIfArrived(run, 'Arrived at B — field sprayed, mission complete');
  },
};