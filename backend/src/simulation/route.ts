import { Point } from './simulation.types';

export const ROUTE_START: Point = { x: 90, y: 430 };
export const ROUTE_END: Point = { x: 810, y: 110 };

export function pointOnRoute(progress: number): Point {
  const t = Math.min(1, Math.max(0, progress));
  return {
    x: ROUTE_START.x + (ROUTE_END.x - ROUTE_START.x) * t,
    y: ROUTE_START.y + (ROUTE_END.y - ROUTE_START.y) * t,
  };
}