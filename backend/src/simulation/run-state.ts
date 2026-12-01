import { DroneState, Point, SimMode } from './simulation.types';
import { pointOnRoute } from './route';

export interface RunState extends DroneState {
  tick: number;
  done: boolean;
  drift: Point | null;
  lostTicks: number;
  offset: Point;
  detectedAt: number | null;
  history: Point[];
  stallTicks: number;
}

export function createRun(scenarioId: string, mode: SimMode): RunState {
  const start = pointOnRoute(0);
  return {
    scenarioId,
    mode,
    progress: 0,
    truePos: start,
    perceivedPos: start,
    perceivedLabel: '',
    linkStrength: 100,
    latencyMs: 40,
    status: 'flying',
    message: 'Taking off from A',
    alert: false,
    threats: [],
    tiles: [],
    defenseActive: false,
    tick: 0,
    done: false,
    drift: null,
    lostTicks: 0,
    offset: { x: 0, y: 0 },
    detectedAt: null,
    history: [],
    stallTicks: 0,
  };
}

export function toDroneState(run: RunState): DroneState {
  return {
    scenarioId: run.scenarioId,
    mode: run.mode,
    progress: run.progress,
    truePos: run.truePos,
    perceivedPos: run.perceivedPos,
    perceivedLabel: run.perceivedLabel,
    linkStrength: run.linkStrength,
    latencyMs: run.latencyMs,
    status: run.status,
    message: run.message,
    alert: run.alert,
    threats: run.threats,
    tiles: run.tiles,
    defenseActive: run.defenseActive,
  };
}