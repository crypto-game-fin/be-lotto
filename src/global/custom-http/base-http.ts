import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Observable } from 'rxjs';

@Injectable()
export class BaseHttp {
  constructor(@Inject(HttpService) private readonly httpService: HttpService) {}

  protected getRequest = <T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Observable<AxiosResponse<T>> => {
    return this.httpService.get<T>(url, config);
  };

  protected deleteRequest = <T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Observable<AxiosResponse<T>> => {
    return this.httpService.delete<T>(url, config);
  };

  protected headRequest = <T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Observable<AxiosResponse<T>> => {
    return this.httpService.head<T>(url, config);
  };

  protected postRequest = <T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Observable<AxiosResponse<T>> => {
    return this.httpService.post<T>(url, data, config);
  };

  protected putRequest = <T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Observable<AxiosResponse<T>> => {
    return this.httpService.put<T>(url, data, config);
  };

  protected patchRequest = <T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Observable<AxiosResponse<T>> => {
    return this.httpService.patch<T>(url, data, config);
  };
}
