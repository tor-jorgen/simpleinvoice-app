export default interface EventDef<T> {
  target: {
    name: keyof T;
    value: T[keyof T];
  };
}
