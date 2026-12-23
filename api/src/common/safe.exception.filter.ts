import { ArgumentsHost, Catch, HttpException, Logger } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';

@Catch()
export class SafeExceptionFilter extends BaseExceptionFilter {
  private readonly logger = new Logger('Exceptions');

    catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof HttpException || this.isHttpError(exception)) {
      return super.catch(exception, host);
    }

    const error = exception as Error;
    const { method, path } = host.switchToHttp().getRequest();
    // One argument only: passing error.stack as a second one prints the "at ..." lines
    this.logger.error(`${method} ${path} failed: ${error.message}`);

    host.switchToHttp().getResponse().status(500).json({
      statusCode: 500,
      message: 'Internal server error',
    });
  }
}