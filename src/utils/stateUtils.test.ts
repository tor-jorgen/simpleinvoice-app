import {
  handleAddToArray,
  handleAddToStateArray,
  handleRemoveFromArray,
  handleReplaceArray,
  handleReplaceArrayItem,
  handleUpdate,
  handleUpdateArray,
  upsertArray,
} from './stateUtils.ts';
import { expect, jest, test } from '@jest/globals';
import React from 'react';

test('handleUpdate adds property to state object', () => {
  interface MockState {
    id: number;
    name?: string;
  }
  const setState = jest.fn<React.Dispatch<React.SetStateAction<MockState>>>();
  handleUpdate(setState, 'name', 'value');
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: MockState) => MockState;
  const prev: MockState = { id: 0 };
  expect(updater(prev)).toEqual({ id: 0, name: 'value' });
});

test('handleAddToArray adds item to an array in a state object', () => {
  interface MockState {
    array: Array<{ id: number }>;
  }
  const setState = jest.fn<React.Dispatch<React.SetStateAction<MockState>>>();
  handleAddToArray(setState, 'array', { id: 1 });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: MockState) => MockState;
  const prev: MockState = { array: [{ id: 0 }] };
  expect(updater(prev)).toEqual({ array: [{ id: 0 }, { id: 1 }] });
});

test('handleUpdateArray updates an object in an array in a state object', () => {
  interface MockState {
    array: Array<{ id: number }>;
  }
  const setState = jest.fn<React.Dispatch<React.SetStateAction<MockState>>>();
  handleUpdateArray(setState, 'array', 0, 'id', 1);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: MockState) => MockState;
  const prev = { array: [{ id: 0 }] };
  expect(updater(prev)).toEqual({ array: [{ id: 1 }] });
});

test('upsertArray adds a new item to a state array', () => {
  const setState = jest.fn<React.Dispatch<React.SetStateAction<Array<{ id: number; name: string }>>>>();
  upsertArray(setState, { id: 1, name: 'new' });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (
    prev: Array<{ id: number; name: string }>,
  ) => Array<{ id: number; name: string }>;
  const prev = [{ id: 0, name: 'old' }];
  expect(updater(prev)).toEqual([
    { id: 0, name: 'old' },
    { id: 1, name: 'new' },
  ]);
});

test('upsertArray updates existing item in a state array', () => {
  const setState = jest.fn<React.Dispatch<React.SetStateAction<Array<{ id: number; name: string }>>>>();
  upsertArray(setState, { id: 0, name: 'new' });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (
    prev: Array<{ id: number; name: string }>,
  ) => Array<{ id: number; name: string }>;
  const prev = [{ id: 0, name: 'old' }];
  expect(updater(prev)).toEqual([{ id: 0, name: 'new' }]);
});

test('handleReplaceArray replaces an array in a state object', () => {
  interface MockState {
    array: Array<{ id: number; name: string }>;
  }
  const setState = jest.fn<React.Dispatch<React.SetStateAction<MockState>>>();
  handleReplaceArray(setState, 'array', [
    { id: 1, name: 'new' },
    { id: 2, name: 'newer' },
  ]);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: MockState) => MockState;
  const prev = { array: [{ id: 0, name: 'old' }] };
  expect(updater(prev)).toEqual({
    array: [
      { id: 1, name: 'new' },
      { id: 2, name: 'newer' },
    ],
  });
});

test('handleReplaceArrayItem replaces an item in an array in a state object', () => {
  interface MockState {
    array: Array<{ id: number; name: string }>;
  }
  const setState = jest.fn<React.Dispatch<React.SetStateAction<MockState>>>();
  handleReplaceArrayItem(setState, 'array', 0, { id: 10, name: 'new' });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: MockState) => MockState;
  const prev = {
    array: [
      { id: 0, name: 'old' },
      { id: 1, name: 'old' },
    ],
  };
  expect(updater(prev)).toEqual({
    array: [
      { id: 10, name: 'new' },
      { id: 1, name: 'old' },
    ],
  });
});

test('handleRemoveFromArray removes an item from an array in a state object', () => {
  interface MockState {
    array?: Array<{ id: number; name: string }>;
  }
  const setState = jest.fn<React.Dispatch<React.SetStateAction<MockState>>>();
  handleRemoveFromArray(setState, 'array', 0);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: MockState) => MockState;
  const prev = {
    array: [
      { id: 0, name: 'old' },
      { id: 1, name: 'old' },
    ],
  };
  expect(updater(prev)).toEqual({ array: [{ id: 1, name: 'old' }] });
});

test('handleAddToStateArray adds an object to state array', () => {
  const setState = jest.fn<React.Dispatch<React.SetStateAction<Array<{ id: number }>>>>();
  handleAddToStateArray(setState, { id: 1 });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: Array<{ id: number }>) => Array<{ id: number }>;
  const prev = [{ id: 0 }];
  expect(updater(prev)).toEqual([{ id: 0 }, { id: 1 }]);
});

test('handleAddToStateArray adds a string to state array', () => {
  const setState = jest.fn<React.Dispatch<React.SetStateAction<Array<string>>>>();
  handleAddToStateArray(setState, '1' as string);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: Array<string>) => Array<string>;
  const prev = ['0'];
  expect(updater(prev)).toEqual(['0', '1']);
});

test('handleAddToStateArray adds an array to state array', () => {
  const setState = jest.fn<React.Dispatch<React.SetStateAction<Array<string>>>>();
  handleAddToStateArray(setState, ['1', '2']);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0]![0] as (prev: Array<string>) => Array<string>;
  const prev = ['0'];
  expect(updater(prev)).toEqual(['0', '1', '2']);
});
