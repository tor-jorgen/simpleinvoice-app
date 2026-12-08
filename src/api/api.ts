import ErrorCode from '../model/ErrorCodes.ts';
import Identifiable from '../model/Identifiable.ts';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { getRequired } from '../utils/propertyUtil.ts';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface ErrorResponse {
  code: ErrorCode | string;
}

interface ApiResult<T extends Identifiable | string> {
  ok: boolean;
  status: number;
  statusText: string;
  item: T;
  list: Array<T>;
  errorList: Array<T>;
  skippedList: Array<T>;
  errorCodes: Array<ErrorResponse>;
  errorText: string;
}

const apiHasError = <T extends Identifiable | string>(apiResult: ApiResult<T>, errorCode: ErrorCode) => {
  return apiResult.errorCodes.find((item) => item.code === errorCode);
};

const getResultTemplate = <T extends Identifiable | string>(): ApiResult<T> => {
  return {
    ok: true,
    status: 0,
    statusText: '',
    item: {} as T,
    list: [],
    errorList: [],
    skippedList: [],
    errorCodes: [],
    errorText: '',
  };
};

const addQueryParams = (url: string, queryParams: string[]) => {
  if (queryParams.length > 0) {
    url = `${url}?${queryParams.join('&')}`;
  }
  return url;
};
/**
 * Get a list of items.
 *
 * @param apiName name of endpoint
 * @param urlPath path to endpoint
 * @param listPropertyName name of property in the result that contains the list of items
 * @param fromJson function to convert from JSON to format expected by recipient
 * @param activeOnly `true` if only active items should be fetched. Default `false` fetches all
 * @param ids if given, only these IDs will be fetched
 * @param isArray set to `true` if an array is expected, else set to `false`
 */
const getItems = async <S, T extends Identifiable>(
  apiName: string,
  urlPath: string,
  listPropertyName: string | null,
  fromJson: (json: S) => T,
  activeOnly: boolean = false,
  ids: string[] | null = null,
  isArray: boolean = true,
): Promise<ApiResult<T>> => {
  if (isArray) {
    getRequired<string>('listPropertyName', listPropertyName);
  }

  const queryParams: string[] = [];
  if (activeOnly) {
    queryParams.push('active_only=true');
  }
  if (ids && ids?.length > 0) {
    queryParams.push(`ids=${ids.join(',')}`);
  }
  const url = addQueryParams(`${API_BASE_URL}/${urlPath}`, queryParams);
  const result: ApiResult<T> = getResultTemplate();
  try {
    const response = await fetch(url);
    result.status = response.status;
    result.statusText = response.statusText;
    if (response.ok) {
      const json = await response.json();
      if (isArray && json && Array.isArray(json[listPropertyName as keyof S])) {
        result.list = json[listPropertyName as keyof S].map((item: S): T => fromJson(item));
      } else if (!isArray) {
        result.item = fromJson(json);
      } else {
        console.error('Failed to fetch', apiName, '! Invalid format:', json);
        result.ok = false;
        result.errorText = 'Invalid format';
      }
    } else {
      const errorText = await response.text();
      result.ok = false;
      result.errorText = errorText;
      console.error('Failed to fetch', apiName, '!: ', errorText);
    }
  } catch (e) {
    console.error('Failed to fetch', apiName, '!:', e);
    result.ok = false;
    result.errorText = `Failed to fetch ${apiName}`;
  }
  return result;
};

/**
 * Create or update an item.
 *
 * @param apiName name of endpoint
 * @param urlPath path to endpoint
 * @param item the item to create or update
 * @param toJson function to convert the item to JSON format expected by endpoint
 * @param fromJson function to convert from JSON to format expected by recipient
 * @param id set the ID if this is an update, otherwise set it to `null`
 * @param message set the message if this is an update, otherwise set it to `null`
 */
const upsertItem = async <R, S, T extends Identifiable>(
  apiName: string,
  urlPath: string,
  item: T,
  toJson: (item: T) => R,
  fromJson: (json: S) => T,
  id: string | null,
  message: string | null,
): Promise<ApiResult<T>> => {
  const pathParam = id ? `/${item.id}` : '';
  const result: ApiResult<T> = getResultTemplate();
  const method = id ? 'PUT' : 'POST';
  const body = {
    item: toJson(item),
    message,
  };

  try {
    const response = await fetch(`${API_BASE_URL}/${urlPath}${pathParam}`, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        Origin: globalThis.location.origin,
      },
      body: JSON.stringify(body),
    });
    result.status = response.status;
    result.statusText = response.statusText;
    if (response.ok) {
      const json = await response.json();
      if (json) {
        result.item = fromJson(json);
      } else {
        console.error('Failed to ', method, ' into ', apiName, '!: ', response);
        result.ok = false;
      }
    } else {
      const errorText = await response.text();
      result.ok = false;
      result.errorText = errorText;
      console.error('Failed to ', method, ' into ', apiName, '!: ', errorText);
    }
  } catch (e) {
    console.error('Failed to ', method, ' into ', apiName, '!: ', e);
    result.ok = false;
    result.errorText = `Failed to ${method} into ${apiName}!`;
  }
  return result;
};

/**
 * Delete an item.
 *
 * @param apiName name of endpoint
 * @param urlPath path to endpoint
 * @param id the ID of the item to delete
 * @param message optional message to describe the deletion
 */
const deleteItem = async <T extends Identifiable>(
  apiName: string,
  urlPath: string,
  id: string,
  message: string | null,
): Promise<ApiResult<T>> => {
  const queryParams: string[] = [];
  if (message) {
    queryParams.push(`message=${message}`);
  }

  const url = addQueryParams(`${API_BASE_URL}/${urlPath}/${id}`, queryParams);
  const result: ApiResult<T> = getResultTemplate();
  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Origin: globalThis.location.origin,
      },
    });
    result.status = response.status;
    result.statusText = response.statusText;
    if (!response.ok) {
      const errorText = await response.text();
      result.ok = false;
      result.errorCodes = JSON.parse(errorText)?.errors?.map((error: ErrorResponse) => error);
      result.errorText = errorText;
      console.error('Failed to delete', id, 'from', apiName, '!: ', errorText);
    }
  } catch (err) {
    result.ok = false;
    result.errorText = `Failed to delete ${id} from ${apiName}!`;
    console.error('Failed to delete', id, 'from', apiName, '!: ', err);
  }
  return result;
};

interface UseDataResult<T extends Identifiable> {
  values: Array<T>;
  loading: boolean;
  error: boolean;
  setValues: Dispatch<SetStateAction<Array<T>>>;
}

// TODO: Add exponential backoff
const useData = <T extends Identifiable>(
  activeOnly: boolean,
  getValues: (activeOnly: boolean, _openOnly: boolean, ids: string[] | null) => Promise<ApiResult<T>>,
  _openOnly: boolean = false,
  ids: string[] | null = null,
): UseDataResult<T> => {
  const [values, setValues] = useState<Array<T>>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  useEffect(() => {
    const fetchValues = async () => {
      setLoading(true);
      const result = await getValues(activeOnly, _openOnly, ids);
      if (result.ok) {
        setLoading(false);
        setError(false);
        setValues(result.list);
        clearInterval(intervalId);
      } else {
        setError(true);
      }
    };

    fetchValues().then();
    const intervalId = setInterval(fetchValues, 5000);

    // Cleanup function
    return () => clearInterval(intervalId);
  }, [activeOnly, getValues, _openOnly, ids]);

  return { values, loading, error, setValues };
};

export default API_BASE_URL;
export { useData, getItems, upsertItem, deleteItem, getResultTemplate, apiHasError };
export type { ApiResult, Identifiable, UseDataResult };
