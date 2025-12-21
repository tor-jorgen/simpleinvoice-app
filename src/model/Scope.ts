import Selectable from './Selectable.ts';

const Scope = {
  ADMIN: { value: 'ADMIN', labelKey: 'scope.ADMIN' },
  USER: { value: 'USER', labelKey: 'scope.USER' },
} as const satisfies Record<string, Selectable>;

type Scope = (typeof Scope)[keyof typeof Scope];

const getScopes = (): Scope[] => {
  return Object.values(Scope);
};

export default Scope;

export { getScopes };
