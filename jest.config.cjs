module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom', // or 'node'
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
  },
};
