import type { Point, ThreatKind } from '../types/simulation';
import { ROUTE_START, ROUTE_END } from './mapConfig';

// Where each scenario's threat sits BEFORE the flight starts, so the map isn't empty.
// These mirror the constants in backend/src/simulation/behaviors/*.ts —
// if you move a threat there, update it here too.

export interface ThreatPreview {
  kind: ThreatKind;
  pos: Point;
  range: number;
}

function pointOnRoute(progress: number): Point {
  return {
    x: ROUTE_START.x + (ROUTE_END.x - ROUTE_START.x) * progress,
    y: ROUTE_START.y + (ROUTE_END.y - ROUTE_START.y) * progress,
  };
}

const routeMid = pointOnRoute(0.55);
const spoofStart = pointOnRoute(0.3);
const floodStart = pointOnRoute(0.45);

export const THREAT_PREVIEWS: Record<string, ThreatPreview> = {
  jamming: { kind: 'jammer', pos: { x: routeMid.x + 20, y: routeMid.y - 75 }, range: 200 },
  'gps-spoofing': { kind: 'spoofer', pos: { x: spoofStart.x - 10, y: spoofStart.y + 70 }, range: 140 },
  dos: { kind: 'attacker', pos: { x: floodStart.x - 30, y: floodStart.y + 95 }, range: 110 },
};