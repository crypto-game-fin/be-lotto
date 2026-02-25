import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { TErrorResponse } from '.';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const errorName =
      exception instanceof Error
        ? exception.constructor.name
        : 'InternalServerError';
    const errorMessage =
      exception instanceof Error ? exception.message : 'InternalServerError';

    console.log(`AllExceptionsFilter errorMessage: ${errorMessage}`);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      status: 'error',
      error: errorName,
      message: errorMessage,
    } as TErrorResponse);
  }
}
