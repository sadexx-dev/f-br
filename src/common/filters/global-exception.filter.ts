import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { LokiLogger } from 'src/libs/logger';
import { PrometheusService } from 'src/libs/prometheus/services';
import { IErrorResponse } from 'src/common/interfaces';
import { FastifyRequest } from 'fastify';
import { FastifyReply } from 'fastify/types/reply';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly lokiLogger = new LokiLogger(GlobalExceptionFilter.name);
  constructor(private readonly prometheusService: PrometheusService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<FastifyRequest>();
    const response = ctx.getResponse<FastifyReply>();
    let status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    const defaultMessage: string = 'Unexpected error occurred';
    let exceptionResponse: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      exceptionResponse = exception.getResponse();
    }

    const responseErrorBody = this.buildErrorResponse(status, request.url, defaultMessage, exceptionResponse);

    this.lokiLogger.error(JSON.stringify(responseErrorBody.message), (exception as Error).stack);
    this.recordErrorMetrics(request, status);

    response.status(status).send(responseErrorBody);
  }

  private recordErrorMetrics(request: FastifyRequest, statusCode: number): void {
    const method = request.method;
    const route: string = request.url.startsWith('/v1') ? request.url : 'scam';

    const startTime = request.startTime;
    const [seconds, nanoseconds] = process.hrtime(startTime);
    const secondsToNanoseconds: number = 1e9;
    const durationInSeconds = seconds + nanoseconds / secondsToNanoseconds;

    this.prometheusService.recordHttpRequestDuration(method, route, statusCode, durationInSeconds);
  }

  private buildErrorResponse(
    statusCode: number,
    path: string,
    defaultMessage: string,
    exceptionResponse: unknown,
  ): IErrorResponse {
    const baseResponse: IErrorResponse = {
      statusCode: statusCode,
      timestamp: new Date().toISOString(),
      path: path,
      message: defaultMessage,
    };

    if (exceptionResponse && typeof exceptionResponse === 'object') {
      const responseObj: { message?: string | string[]; details?: IErrorResponse['details'] } = exceptionResponse;

      if (typeof responseObj.message === 'string') {
        baseResponse.message = responseObj.message;
      }

      if (Array.isArray(responseObj.message)) {
        baseResponse.message = responseObj.message;
      }

      if (Array.isArray(responseObj.details)) {
        baseResponse.details = responseObj.details;
      }
    } else if (typeof exceptionResponse === 'string') {
      baseResponse.message = exceptionResponse;
    }

    return baseResponse;
  }
}
