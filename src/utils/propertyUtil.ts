const getRequired = <T>(name: string, value: T | null | undefined): T => {
  return (
    value ??
    (() => {
      throw new Error(`${name} is required`);
    })()
  );
};

const stripEmpty = (str: string | null | undefined): string | null => (str && str.trim() !== '' ? str : null);

export { getRequired, stripEmpty };
