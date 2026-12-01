import { useEffect, useRef } from 'react';
import type { CropTile, DroneState, Point, Threat } from '../types/simulation';
import { MAP_WIDTH, MAP_HEIGHT, ROUTE_START, ROUTE_END, M_PER_PX } from '../sim/mapConfig';
import { THREAT_PREVIEWS, type ThreatPreview } from '../sim/threatPreview';

const EDGE_PADDING = 8;
const HUD_MAX_WIDTH = 740;

interface FlightMapProps {
  drone: DroneState | null;
  scenarioId?: string;
}

export function FlightMap({ drone, scenarioId }: FlightMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<Point[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    if (!drone || drone.progress < 0.01) trailRef.current = [];
    if (drone) trailRef.current.push(drone.truePos);

    drawField(ctx);
    if (drone && drone.tiles.length > 0) drawTiles(ctx, drone.tiles);
    drawThreats(ctx, drone?.threats ?? []);
    drawRoute(ctx);
    drawTrail(ctx, trailRef.current);

    if (!drone) {
      const preview = scenarioId ? THREAT_PREVIEWS[scenarioId] : undefined;
      if (preview) drawThreatPreview(ctx, preview);
      drawDrone(ctx, ROUTE_START, '#e6edf3', 1);
      return;
    }

    if (drone.status === 'flying') {
      for (const threat of drone.threats) {
        if (threat.kind === 'attacker' && threat.active) {
          drawPackets(ctx, threat.pos, drone.truePos, drone.defenseActive);
        }
      }
    }

    const lostContact = drone.status === 'lost' || drone.status === 'crashed';

    if (lostContact) {
      drawLastKnown(ctx, drone.perceivedPos);
      drawDrone(ctx, drone.truePos, '#f85149', 0.75);
      drawLabel(
        ctx,
        drone.truePos,
        drone.status === 'crashed' ? 'came down here' : "actual drone (operator can't see it)",
        '#ffa198',
      );
    } else {
      const split = splitDistance(drone);
      if (split > 2) {
        drawDrone(ctx, drone.perceivedPos, '#58a6ff', 0.6);
        drawGap(ctx, drone.truePos, drone.perceivedPos, split);
        if (split > 30) {
          drawLabel(ctx, drone.perceivedPos, drone.perceivedLabel || 'what the drone thinks', '#79c0ff');
          drawLabel(ctx, drone.truePos, 'where it really is', '#e6edf3');
        }
      }
      drawDrone(ctx, drone.truePos, '#e6edf3', 1);
      if (drone.defenseActive && drone.status === 'flying') drawShield(ctx, drone.truePos);
    }

    if (drone.tiles.length > 0) drawTileLegend(ctx);
    drawHud(ctx, drone);
  }, [drone, scenarioId]);

  return (
    <canvas ref={canvasRef} width={MAP_WIDTH} height={MAP_HEIGHT} className="flight-map" />
  );
}

function drawField(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#10281a';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  ctx.strokeStyle = 'rgba(120, 200, 120, 0.12)';
  ctx.lineWidth = 1;
  for (let x = -300; x < MAP_WIDTH; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 300, MAP_HEIGHT);
    ctx.stroke();
  }
}

function drawTiles(ctx: CanvasRenderingContext2D, tiles: CropTile[]) {
  const size = 30;
  for (const tile of tiles) {
    const { x, y } = tile.pos;

    let fill = 'rgba(63, 185, 80, 0.35)';
    if (tile.infected) fill = 'rgba(210, 153, 34, 0.75)';
    if (tile.spread) fill = 'rgba(140, 90, 30, 0.95)';
    if (tile.scanned && tile.predictedInfected) fill = 'rgba(88, 166, 255, 0.5)';

    ctx.fillStyle = fill;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);

    if (!tile.scanned) continue;
    ctx.lineWidth = 2;
    ctx.font = 'bold 16px Roboto, sans-serif';
    if (tile.predictedInfected) {
      ctx.strokeStyle = '#58a6ff';
      ctx.strokeRect(x - size / 2, y - size / 2, size, size);
      ctx.fillStyle = '#58a6ff';
      ctx.fillText('✓', x - 5, y - 20);
    } else if (tile.infected) {
      ctx.strokeStyle = '#f85149';
      ctx.strokeRect(x - size / 2, y - size / 2, size, size);
      ctx.fillStyle = '#f85149';
      ctx.fillText('✗', x - 5, y - 20);
    }
  }
}

function drawTileLegend(ctx: CanvasRenderingContext2D) {
  const items: [string, string][] = [
    ['rgba(63, 185, 80, 0.6)', 'healthy'],
    ['rgba(210, 153, 34, 0.9)', 'infected'],
    ['rgba(88, 166, 255, 0.8)', 'sprayed ✓'],
    ['#f85149', 'missed by AI ✗'],
    ['rgba(140, 90, 30, 1)', 'blight spread'],
  ];
  ctx.font = '14px Roboto, sans-serif';
  const legendWidth = items.reduce((sum, [, label]) => sum + 17 + ctx.measureText(label).width + 18, 10);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(12, MAP_HEIGHT - 40, legendWidth, 28);
  ctx.font = '14px Roboto, sans-serif';
  let x = 22;
  for (const [color, label] of items) {
    ctx.fillStyle = color;
    ctx.fillRect(x, MAP_HEIGHT - 32, 12, 12);
    ctx.fillStyle = '#e6edf3';
    ctx.fillText(label, x + 17, MAP_HEIGHT - 21);
    x += 17 + ctx.measureText(label).width + 18;
  }
}

function drawThreats(ctx: CanvasRenderingContext2D, threats: Threat[]) {
  const seconds = performance.now() / 1000;

  for (const threat of threats) {
    const { pos, range, active } = threat;
    const label = threat.kind.toUpperCase();

    if (!active) {
      ctx.fillStyle = '#6e7681';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '15px Roboto, sans-serif';
      ctx.fillText(`${label} (off)`, pos.x + 12, pos.y + 5);
      continue;
    }

    ctx.fillStyle = 'rgba(248, 81, 73, 0.10)';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, range, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f85149';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = ((seconds * 0.6 + i / 3) % 1) * range;
      ctx.globalAlpha = 1 - r / range;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#f85149';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 16px Roboto, sans-serif';
    ctx.fillText(label, pos.x + 14, pos.y + 6);
  }
}

function drawThreatPreview(ctx: CanvasRenderingContext2D, threat: ThreatPreview) {
  const { pos, range } = threat;
  ctx.save();
  ctx.fillStyle = 'rgba(248, 81, 73, 0.05)';
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, range, 0, Math.PI * 2);
  ctx.fill();

  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = 'rgba(248, 81, 73, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, range, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#f85149';
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 16px Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${threat.kind.toUpperCase()} · waiting`, pos.x, pos.y - 16);
  ctx.restore();
}

function drawPackets(ctx: CanvasRenderingContext2D, from: Point, to: Point, blocked: boolean) {
  const seconds = performance.now() / 1000;
  const count = 16;
  ctx.fillStyle = '#f85149';
  for (let i = 0; i < count; i++) {
    const t = (seconds * 1.2 + i / count) % 1;
    const wobble = ((i * 37) % 21) - 10;
    const x = from.x + (to.x - from.x) * t + wobble;
    const y = from.y + (to.y - from.y) * t - wobble;
    if (blocked && Math.hypot(x - to.x, y - to.y) < 34) continue;
    ctx.fillRect(x - 3, y - 3, 6, 6);
  }
}

function drawRoute(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = 'rgba(230, 237, 243, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ROUTE_START.x, ROUTE_START.y);
  ctx.lineTo(ROUTE_END.x, ROUTE_END.y);
  ctx.stroke();
  ctx.restore();
  drawPoint(ctx, ROUTE_START, 'A · Base', 0, 44, 'center');
  drawPoint(ctx, ROUTE_END, 'B · Field end', 0, -36, 'center');
}

function drawPoint(
  ctx: CanvasRenderingContext2D,
  p: Point,
  label: string,
  dx: number,
  dy: number,
  align: CanvasTextAlign = 'left',
) {
  ctx.fillStyle = '#e6edf3';
  ctx.beginPath();
  ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 18px Roboto, sans-serif';
  ctx.textAlign = align;
  ctx.fillText(label, p.x + dx, p.y + dy);
  ctx.textAlign = 'left';
}

function drawTrail(ctx: CanvasRenderingContext2D, trail: Point[]) {
  if (trail.length < 2) return;
  ctx.strokeStyle = 'rgba(230, 237, 243, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(trail[0].x, trail[0].y);
  for (const p of trail) ctx.lineTo(p.x, p.y);
  ctx.stroke();
}

function drawDrone(ctx: CanvasRenderingContext2D, p: Point, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(10, 10);
  ctx.moveTo(10, -10);
  ctx.lineTo(-10, 10);
  ctx.stroke();
  for (const [x, y] of [[-10, -10], [10, -10], [10, 10], [-10, 10]]) {
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillRect(-4, -4, 8, 8);
  ctx.restore();
}

function drawLastKnown(ctx: CanvasRenderingContext2D, p: Point) {
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#58a6ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#58a6ff';
  ctx.font = 'bold 18px Roboto, sans-serif';
  ctx.fillText('?', p.x - 5, p.y + 6);
  ctx.font = '15px Roboto, sans-serif';
  drawTextAwayFromEdge(ctx, 'last known position', p.x, p.y + 5, 22);
}

function drawShield(ctx: CanvasRenderingContext2D, p: Point) {
  ctx.save();
  ctx.strokeStyle = '#3fb950';
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawLabel(ctx: CanvasRenderingContext2D, p: Point, text: string, color: string) {
  ctx.fillStyle = color;
  ctx.font = '15px Roboto, sans-serif';
  drawTextAwayFromEdge(ctx, text, p.x, p.y - 18, 18);
}

function drawTextAwayFromEdge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  offset: number,
) {
  const width = ctx.measureText(text).width;
  const fitsOnRight = x + offset + width <= MAP_WIDTH - EDGE_PADDING;
  if (fitsOnRight) {
    ctx.fillText(text, x + offset, y);
    return;
  }
  ctx.textAlign = 'right';
  ctx.fillText(text, x - offset, y);
  ctx.textAlign = 'left';
}

function splitDistance(drone: DroneState): number {
  return Math.hypot(
    drone.truePos.x - drone.perceivedPos.x,
    drone.truePos.y - drone.perceivedPos.y,
  );
}

function drawGap(ctx: CanvasRenderingContext2D, a: Point, b: Point, splitPx: number) {
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#f85149';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();

  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  ctx.fillStyle = '#ffa198';
  ctx.font = 'bold 17px Roboto, sans-serif';
  drawTextAwayFromEdge(ctx, `${Math.round(splitPx * M_PER_PX)} m off`, mid.x, mid.y, 10);
}

function messageColor(drone: DroneState): string {
  if (drone.alert || drone.status === 'lost' || drone.status === 'crashed') return '#ffa198';
  if (drone.defenseActive || drone.status === 'arrived') return '#7ee787';
  return '#e6edf3';
}

function linkColor(link: number): string {
  if (link > 60) return '#3fb950';
  if (link > 25) return '#d29922';
  return '#f85149';
}

function hudStats(drone: DroneState): string {
  const latency = drone.linkStrength === 0 ? '—' : `${drone.latencyMs} ms`;
  const parts = [
    `Control link ${Math.round(drone.linkStrength)}%`,
    `Latency ${latency}`,
    `Route ${Math.round(drone.progress * 100)}%`,
  ];
  if (drone.tiles.length > 0) {
    const infectedSeen = drone.tiles.filter((t) => t.scanned && t.infected);
    const caught = infectedSeen.filter((t) => t.predictedInfected).length;
    parts.push(`AI caught ${caught}/${infectedSeen.length}`);
  }
  return parts.join('  ·  ');
}

function drawHud(ctx: CanvasRenderingContext2D, drone: DroneState) {
  const stats = hudStats(drone);
  ctx.font = 'bold 17px Roboto, sans-serif';
  const messageWidth = ctx.measureText(drone.message).width;
  ctx.font = '14px Roboto, sans-serif';
  const statsWidth = ctx.measureText(stats).width;
  const hudWidth = Math.min(HUD_MAX_WIDTH, Math.max(24 + messageWidth, 236 + statsWidth) + 16);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(12, 12, hudWidth, 64);

  ctx.fillStyle = messageColor(drone);
  ctx.font = 'bold 17px Roboto, sans-serif';
  ctx.fillText(drone.message, 24, 38);

  ctx.fillStyle = '#30363d';
  ctx.fillRect(24, 50, 200, 10);
  ctx.fillStyle = linkColor(drone.linkStrength);
  ctx.fillRect(24, 50, drone.linkStrength * 2, 10);

  ctx.fillStyle = '#e6edf3';
  ctx.font = '14px Roboto, sans-serif';
  ctx.fillText(stats, 236, 60);
}