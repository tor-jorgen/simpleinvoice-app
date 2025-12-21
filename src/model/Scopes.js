const Scopes = Object.freeze({
  ADMIN: 'ADMIN',
  USER: 'USER',
});

let admin = { value: Scopes.ADMIN, labelKey: 'scope.ADMIN' };
let user = { value: Scopes.USER, labelKey: 'scope.USER' };

const getScopes = () => {
  return [admin, user];
};

const getScopeKey = (scope) => {
  return `scope.${scope}`;
};

export default Scopes;

export { getScopes, getScopeKey };
