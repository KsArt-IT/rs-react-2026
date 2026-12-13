import { assertNever } from './assertNever';

describe('assertNever', () => {
  it('throws with the value that no case handled (only data outside the types gets here)', () => {
    expect(() => assertNever({ status: 'unexpected' } as never)).toThrow(
      'Unhandled value: {"status":"unexpected"}',
    );
  });
});
