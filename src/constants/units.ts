import type { Units } from '../types/weather';

export const UNIT_SIGN: Readonly<Record<Units, string>> = { metric: '°C', imperial: '°F' };

export const UNIT_LABEL: Readonly<Record<Units, string>> = {
  metric: `Metric (${UNIT_SIGN.metric})`,
  imperial: `Imperial (${UNIT_SIGN.imperial})`,
};
