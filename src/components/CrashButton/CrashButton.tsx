import { useState } from 'react';
import { Button } from '../Button/Button';

export function CrashButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test crash: thrown on purpose by CrashButton');
  }

  return (
    <Button variant="danger" onClick={() => setShouldCrash(true)}>
      Test: simulate a crash
    </Button>
  );
}
