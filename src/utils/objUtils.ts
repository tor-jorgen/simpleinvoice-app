const isObjNull = (obj: object) => {
  return !obj || Object.keys(obj).length === 0;
};

const isObjNotNull = (obj: object) => {
  return !obj || Object.keys(obj).length > 0;
};

export { isObjNull, isObjNotNull };
