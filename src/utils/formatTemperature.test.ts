import { formatTemperature } from './formatTemperature';

describe('formatTemperature', () => {
  it.each([
    [21.6, 'metric', '22°C'],
    [70.2, 'imperial', '70°F'],
    [-0.4, 'metric', '0°C'],
  ] as const)('shows %s in %s as %s (rounded, no conversion)', (temp, units, expected) => {
    expect(formatTemperature(temp, units)).toBe(expected);
  });
});
