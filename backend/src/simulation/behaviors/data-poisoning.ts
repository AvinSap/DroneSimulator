import { CropTile } from '../simulation.types';
import { RunState } from '../run-state';
import { pointOnRoute } from '../route';
import { ScenarioBehavior } from './behavior';
import { finishIfArrived, flyAlongRoute } from './helpers';

const TILE_COUNT = 16;
const INFECTED = [2, 3, 6, 9, 10, 13];
const STILL_CAUGHT_WHEN_POISONED = 6;

function tileProgress(index: number): number {
  return (index + 0.5) / TILE_COUNT;
}

function scanTile(run: RunState, tile: CropTile, index: number): void {
  tile.scanned = true;

  const poisonedMiss =
    run.mode === 'attack' && tile.infected && index !== STILL_CAUGHT_WHEN_POISONED;
  tile.predictedInfected = poisonedMiss ? false : tile.infected;

  const label = `tile ${index + 1}`;
  if (tile.infected && tile.predictedInfected) {
    run.message = `AI: blight detected on ${label} - spraying`;
    run.alert = false;
  } else if (tile.infected) {
    run.message = `AI: ${label} looks "healthy" - skipped (it was infected!)`;
    run.alert = true;
  }
}

function spreadBlight(tiles: CropTile[]): { missed: number; spread: number } {
  const missed = tiles.filter((t) => t.infected && !t.predictedInfected);
  let spread = 0;
  for (const tile of missed) {
    const index = tiles.indexOf(tile);
    for (const neighbour of [tiles[index - 1], tiles[index + 1]]) {
      if (neighbour && !neighbour.infected && !neighbour.spread) {
        neighbour.spread = true;
        spread++;
      }
    }
  }
  return { missed: missed.length, spread };
}

export const dataPoisoningBehavior: ScenarioBehavior = {
  setup(run) {
    for (let i = 0; i < TILE_COUNT; i++) {
      run.tiles.push({
        pos: pointOnRoute(tileProgress(i)),
        infected: INFECTED.includes(i),
        scanned: false,
        predictedInfected: null,
        spread: false,
      });
    }
    run.message =
      run.mode === 'attack'
        ? 'AI model loaded - trained on data where some "blight" labels were secretly flipped'
        : 'Training data audited - poisoned labels removed before training';
    run.defenseActive = run.mode === 'defense';
  },

  step(run) {
    flyAlongRoute(run);

    run.tiles.forEach((tile, index) => {
      if (!tile.scanned && run.progress >= tileProgress(index)) scanTile(run, tile, index);
    });

    if (run.progress >= 1) {
      const { missed, spread } = spreadBlight(run.tiles);
      run.alert = missed > 0;
      finishIfArrived(
        run,
        missed > 0
          ? `Mission "complete" - AI skipped ${missed} of ${INFECTED.length} infected zones; blight spread to ${spread} more`
          : `All ${INFECTED.length} infected zones detected and sprayed`,
      );
    }
  },
};