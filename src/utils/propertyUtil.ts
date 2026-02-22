const getRequired = <T>(name: string, value: T | null | undefined): T => {
  return (
    value ??
    (() => {
      throw new Error(`${name} is required`);
    })()
  );
};

export { getRequired };
