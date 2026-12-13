import { classNames } from './classNames';

describe('classNames', () => {
  it('joins the given classes with spaces, skipping false, null, undefined and empty strings', () => {
    expect(classNames('button', false, 'primary', null, undefined, '', 'wide')).toBe(
      'button primary wide',
    );
  });

  it('returns an empty string when no class is given', () => {
    expect(classNames(false)).toBe('');
  });
});
