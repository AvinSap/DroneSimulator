import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ScenariosService } from '../scenarios/scenarios.service';
import { DroneState, SimMode } from './simulation.types';
import { RunState, createRun, toDroneState } from './run-state';
import { ScenarioBehavior } from './behaviors/behavior';
import { getBehavior } from './behaviors';
import { TICK_MS } from './constants';

interface ActiveRun {
  run: RunState;
  behavior: ScenarioBehavior;
  onState: (state: DroneState) => void;
  timer: ReturnType<typeof setInterval> | null;
}

@Injectable()
export class SimulationService implements OnModuleDestroy {
  private readonly runs = new Map<string, ActiveRun>();

  constructor(private readonly scenariosService: ScenariosService) {}

  start(
    clientId: string,
    scenarioId: string,
    mode: SimMode,
    onState: (state: DroneState) => void,
  ): void {
    this.stop(clientId);
    this.scenariosService.findOne(scenarioId);

    const behavior = getBehavior(scenarioId);
    const run = createRun(scenarioId, mode);
    behavior.setup(run);
    onState(toDroneState(run));

    const active: ActiveRun = { run, behavior, onState, timer: null };
    this.runs.set(clientId, active);
    this.startTimer(clientId, active);
  }

  pause(clientId: string): void {
    const active = this.runs.get(clientId);
    if (active?.timer) {
      clearInterval(active.timer);
      active.timer = null;
    }
  }

  resume(clientId: string): void {
    const active = this.runs.get(clientId);
    if (active && !active.timer && !active.run.done) {
      this.startTimer(clientId, active);
    }
  }

  stop(clientId: string): void {
    const active = this.runs.get(clientId);
    if (!active) return;
    if (active.timer) clearInterval(active.timer);
    this.runs.delete(clientId);
  }

  onModuleDestroy(): void {
    this.runs.forEach((active) => {
      if (active.timer) clearInterval(active.timer);
    });
    this.runs.clear();
  }

  private startTimer(clientId: string, active: ActiveRun): void {
    active.timer = setInterval(() => {
      active.run.tick++;
      active.behavior.step(active.run);
      active.onState(toDroneState(active.run));
      if (active.run.done) this.stop(clientId);
    }, TICK_MS);
  }
}