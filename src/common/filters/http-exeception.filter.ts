import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { TErrorResponse } from '.';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const message =
      typeof exceptionResponse === 'object' && 'message' in exceptionResponse
        ? JSON.stringify(exceptionResponse)
        : typeof exceptionResponse == 'string'
          ? exceptionResponse
          : '';

    response.status(status).json({
      status: 'error',
      error: exception.name,
      message: message || 'An error occurred',
    } as TErrorResponse);
  }
}
