export type THttpMethod =
  | 'GET'
  | 'DELETE'
  | 'HEAD'
  | 'POST'
  | 'PATCH'
  | 'PUT'
  | 'get'
  | 'delete'
  | 'head'
  | 'post'
  | 'patch'
  | 'put';

export const httpMethods: { [key: string]: THttpMethod } = {
  get: 'get',
  delete: 'delete',
  head: 'head',
  post: 'post',
  patch: 'patch',
  put: 'put',
  GET: 'GET',
  DELETE: 'DELETE',
  HEAD: 'HEAD',
  POST: 'POST',
  PATCH: 'PATCH',
  PUT: 'PUT',
};
