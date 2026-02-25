import { Injectable } from '@nestjs/common';
import {
  Observable,
  catchError,
  firstValueFrom,
  lastValueFrom,
  map,
} from 'rxjs';
import { BaseHttp } from './base-http';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { THttpMethod, httpMethods } from './types';

@Injectable()
export class CustomHttpService extends BaseHttp {
  public sendHttpPromise = (
    method: THttpMethod,
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    let request: Promise<AxiosResponse>;
    if (method == httpMethods.get || method == httpMethods.GET) {
      request = firstValueFrom(this.getRequest(url, config));
    } else if (method == httpMethods.delete || method == httpMethods.DELETE) {
      request = firstValueFrom(this.deleteRequest(url));
    } else if (method == httpMethods.head || method == httpMethods.HEAD) {
      request = firstValueFrom(this.headRequest(url));
    } else if (method == httpMethods.post || method == httpMethods.POST) {
      request = firstValueFrom(this.postRequest(url, data, config));
    } else if (method == httpMethods.patch || method == httpMethods.PATCH) {
      request = firstValueFrom(this.patchRequest(url, data, config));
    } else if (method == httpMethods.put || method == httpMethods.PUT) {
      request = firstValueFrom(this.putRequest(url, data, config));
    }
    return request;
  };

  public retreiveDataFromApi = async <T>(
    method: THttpMethod,
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    let request: Observable<AxiosResponse<T>>;
    if (method == httpMethods.get || method == httpMethods.GET) {
      request = this.getRequest<T>(url, config);
    } else if (method == httpMethods.delete || method == httpMethods.DELETE) {
      request = this.deleteRequest<T>(url, config);
    } else if (method == httpMethods.head || method == httpMethods.HEAD) {
      request = this.headRequest<T>(url, config);
    } else if (method == httpMethods.post || method == httpMethods.POST) {
      request = this.postRequest<T>(url, data, config);
    } else if (method == httpMethods.patch || method == httpMethods.PATCH) {
      request = this.patchRequest<T>(url, data, config);
    } else if (method == httpMethods.put || method == httpMethods.PUT) {
      request = this.putRequest<T>(url, data, config);
    }
    const finalResult = await lastValueFrom(
      request.pipe(
        map((res) => res.data),
        catchError((err: Error) => {
          throw Error(`call api cause Error: ${err.message}`);
        }),
      ),
    );
    return finalResult;
  };
}
