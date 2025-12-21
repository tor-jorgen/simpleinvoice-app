import {
  handleAddToArray,
  handleAddToStateArray,
  handleRemoveFromArray,
  handleReplaceArray,
  handleReplaceArrayItem,
  handleUpdate,
  handleUpdateArray,
  upsertArray,
} from './stateUtils';

test('handleUpdate adds property to state object', () => {
  const setState = jest.fn();
  handleUpdate(setState, 'name', 'value');
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = { id: 0 };
  expect(updater(prev)).toEqual({ id: 0, name: 'value' });
});

test('handleAddToArray adds item to an array in a state object', () => {
  const setState = jest.fn();
  handleAddToArray(setState, 'array', { id: 1 });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = { array: [{ id: 0 }] };
  expect(updater(prev)).toEqual({ array: [{ id: 0 }, { id: 1 }] });
});

test('handleUpdateArray updates an object in an array in a state object', () => {
  const setState = jest.fn();
  handleUpdateArray(setState, 'array', 0, 'id', 1);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = { array: [{ id: 0 }] };
  expect(updater(prev)).toEqual({ array: [{ id: 1 }] });
});

test('upsertArray adds a new item to a state array', () => {
  const setState = jest.fn();
  upsertArray(setState, { id: 1, name: 'new' });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = [{ id: 0, name: 'old' }];
  expect(updater(prev)).toEqual([
    { id: 0, name: 'old' },
    { id: 1, name: 'new' },
  ]);
});

test('upsertArray updates existing item in a state array', () => {
  const setState = jest.fn();
  upsertArray(setState, { id: 0, name: 'new' });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = [{ id: 0, name: 'old' }];
  expect(updater(prev)).toEqual([{ id: 0, name: 'new' }]);
});

test('handleReplaceArray replaces an array in a state object', () => {
  const setState = jest.fn();
  handleReplaceArray(setState, 'array', [
    { id: 1, name: 'new' },
    { id: 2, name: 'newer' },
  ]);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = { array: [{ id: 0, name: 'old' }] };
  expect(updater(prev)).toEqual({
    array: [
      { id: 1, name: 'new' },
      { id: 2, name: 'newer' },
    ],
  });
});

test('handleReplaceArrayItem replaces an item in an array in a state object', () => {
  const setState = jest.fn();
  handleReplaceArrayItem(setState, 'array', 0, { id: 10, name: 'new' });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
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
  const setState = jest.fn();
  handleRemoveFromArray(setState, 'array', 0);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = {
    array: [
      { id: 0, name: 'old' },
      { id: 1, name: 'old' },
    ],
  };
  expect(updater(prev)).toEqual({ array: [{ id: 1, name: 'old' }] });
});

test('handleAddToStateArray adds an object to state array', () => {
  const setState = jest.fn();
  handleAddToStateArray(setState, { id: 1 });
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = [{ id: 0 }];
  expect(updater(prev)).toEqual([{ id: 0 }, { id: 1 }]);
});

test('handleAddToStateArray adds a string to state array', () => {
  const setState = jest.fn();
  handleAddToStateArray(setState, '1');
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = ['0'];
  expect(updater(prev)).toEqual(['0', '1']);
});

test('handleAddToStateArray adds an array to state array', () => {
  const setState = jest.fn();
  handleAddToStateArray(setState, ['1', '2']);
  expect(setState).toHaveBeenCalledWith(expect.any(Function));

  const updater = setState.mock.calls[0][0];
  const prev = ['0'];
  expect(updater(prev)).toEqual(['0', '1', '2']);
});
