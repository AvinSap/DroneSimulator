import { ScenarioBehavior } from './behavior';
import { normalBehavior } from './normal';
import { jammingBehavior } from './jamming';
import { gpsSpoofingBehavior } from './gps-spoofing';
import { dosBehavior } from './dos';
import { dataPoisoningBehavior } from './data-poisoning';

const BEHAVIORS: Record<string, ScenarioBehavior> = {
  normal: normalBehavior,
  jamming: jammingBehavior,
  'gps-spoofing': gpsSpoofingBehavior,
  dos: dosBehavior,
  'data-poisoning': dataPoisoningBehavior,
};

export function getBehavior(scenarioId: string): ScenarioBehavior {
  return BEHAVIORS[scenarioId] ?? normalBehavior;
}