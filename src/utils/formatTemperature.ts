import { UNIT_SIGN } from '../constants/units';
import type { Units } from '../types/weather';

export function formatTemperature(temp: number, units: Units): string {
  return `${Math.round(temp)}${UNIT_SIGN[units]}`;
}
