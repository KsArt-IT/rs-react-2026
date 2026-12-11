import { useState } from 'react';
import { Button } from '../Button/Button';

export function CrashButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test crash: thrown on purpose by CrashButton');
  }

  return <Button onClick={() => setShouldCrash(true)}>Simulate a crash</Button>;
}
