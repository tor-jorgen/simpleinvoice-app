const parseInteger = (value: string | null, defaultValue: number = 0) => {
  if (value === null) {
    return defaultValue;
  }

  return parseInt(value, 10);
};

export { parseInteger };
