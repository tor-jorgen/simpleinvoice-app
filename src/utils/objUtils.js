const isObjNull = (obj) => {
  return !obj || Object.keys(obj).length === 0;
};

export { isObjNull };
