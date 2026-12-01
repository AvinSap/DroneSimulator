import type { ScenarioCategory } from '../types/scenario';
import type { IconName } from '../components/Icon';

const SCENARIO_ICONS: Record<string, IconName> = {
  normal: 'drone',
  jamming: 'jamming',
  'gps-spoofing': 'gps',
  dos: 'flood',
  'data-poisoning': 'poison',
};

export function scenarioIcon(scenarioId: string): IconName {
  return SCENARIO_ICONS[scenarioId] ?? 'drone';
}

export const CATEGORY_LABELS: Record<ScenarioCategory, string> = {
  baseline: 'Baseline',
  radio: 'Radio link',
  navigation: 'Navigation',
  network: 'Network',
  AI: 'AI / ML',
};