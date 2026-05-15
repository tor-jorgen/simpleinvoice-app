import { RefObject } from 'react';

const focusLast = (refs: RefObject<HTMLInputElement[] | null>) => {
  if (refs?.current === null || refs.current.length === 0) {
    return false;
  }

  const lastInput = refs.current.at(-1);
  if (lastInput) {
    lastInput.focus();
    return true;
  }
  return false;
};

export { focusLast };
