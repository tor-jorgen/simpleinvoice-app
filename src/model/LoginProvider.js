const LoginProvider = Object.freeze({
  GOOGLE: 'GOOGLE',
});

let google = { value: LoginProvider.GOOGLE, labelKey: 'login_provider.GOOGLE' };

const getLoginProviders = () => {
  return [google];
};

const getLoginProviderKey = (loginProvider) => {
  return `login_provider.${loginProvider}`;
};

export default LoginProvider;

export { getLoginProviders, getLoginProviderKey };
