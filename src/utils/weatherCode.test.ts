import { describeWeather } from './weatherCode';

describe('describeWeather', () => {
  it.each([
    [0, 'Clear sky'],
    [99, 'Thunderstorm with heavy hail'],
  ])('describes WMO code %i as "%s"', (code, text) => {
    expect(describeWeather(code)).toBe(text);
  });

  it('describes a code outside the table as unknown instead of failing', () => {
    expect(describeWeather(42)).toBe('Unknown conditions');
  });
});
