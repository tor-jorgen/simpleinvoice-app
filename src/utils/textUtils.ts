const replaceArguments = (text: string, args: string[]) => {
  let result: string = text;
  let index: number = 0;
  for (const arg of args) {
    result = result.replaceAll('{' + index++ + '}', arg);
  }
  return result;
};

export { replaceArguments };
