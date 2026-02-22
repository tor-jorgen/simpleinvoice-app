import { replaceArguments } from './textUtils.ts';
import { expect, test } from '@jest/globals';

test('replaceArguments replaces one argument', () => {
  expect(replaceArguments('Are you sure you want to delete: {0}?', ['A'])).toEqual(
    'Are you sure you want to delete: A?',
  );
});

test('replaceArguments replaces two arguments', () => {
  expect(replaceArguments('Are you sure you want to delete: {0} and {1}?', ['A', 'B'])).toEqual(
    'Are you sure you want to delete: A and B?',
  );
});

test('replaceArguments handles string without replaceable arguments', () => {
  expect(replaceArguments('Are you sure you want to delete?', ['A'])).toEqual('Are you sure you want to delete?');
});
