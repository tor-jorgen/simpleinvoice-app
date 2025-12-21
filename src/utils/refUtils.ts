import { RefObject } from 'react';

const focusLast = (refs: RefObject<HTMLInputElement[] | null>) => {
  if (refs === null || refs.current === null || refs.current.length === 0) {
    return false;
  }

  const lastInput = refs.current[refs.current.length - 1];
  if (lastInput) {
    lastInput.focus();
    return true;
  }
  return false;
};

export { focusLast };
