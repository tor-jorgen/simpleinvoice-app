import Selectable from './Selectable.ts';

const LoginProvider = {
  GOOGLE: {
    value: 'GOOGLE',
    labelKey: 'login_provider.GOOGLE.name',
    symbolLabelKey: '',
  },
} as const satisfies Record<string, Selectable>;

type LoginProvider = (typeof LoginProvider)[keyof typeof LoginProvider];

const getLoginProviders = (): LoginProvider[] => {
  return Object.values(LoginProvider);
};

const loginProviderFromString = (str: string): LoginProvider => LoginProvider[str as keyof typeof LoginProvider];

export default LoginProvider;

export { getLoginProviders, loginProviderFromString };
