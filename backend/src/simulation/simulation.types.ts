export interface Point {
  x: number;
  y: number;
}

export type SimMode = 'attack' | 'defense';

export type DroneStatus = 'flying' | 'arrived' | 'lost' | 'crashed';

export type ThreatKind = 'jammer' | 'spoofer' | 'attacker';

export interface Threat {
  kind: ThreatKind;
  pos: Point;
  range: number;
  active: boolean;
}

export interface CropTile {
  pos: Point;
  infected: boolean;
  scanned: boolean;
  predictedInfected: boolean | null;
  spread: boolean;
}

export interface DroneState {
  scenarioId: string;
  mode: SimMode;
  progress: number;
  truePos: Point;
  perceivedPos: Point;
  perceivedLabel: string;
  linkStrength: number;
  latencyMs: number;
  status: DroneStatus;
  message: string;
  alert: boolean;
  threats: Threat[];
  tiles: CropTile[];
  defenseActive: boolean;
}

export interface StartPayload {
  scenarioId: string;
  mode: SimMode;
}

export enum SimEvent {
  Start = 'sim:start',
  Stop = 'sim:stop',
  Pause = 'sim:pause',
  Resume = 'sim:resume',
  State = 'sim:state',
  Error = 'sim:error',
}