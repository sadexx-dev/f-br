import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Histogram, Summary } from 'prom-client';

@Injectable()
export class PrometheusService {
  constructor(
    @InjectMetric('http_request_duration_seconds')
    private readonly httpRequestDurationHistogram: Histogram<string>,
    @InjectMetric('http_request_summary_seconds')
    private readonly httpRequestDurationSummary: Summary<string>,
  ) {}

  /**
   * Records the duration of an HTTP request in both histogram and summary metrics.
   *
   * @param method - The HTTP method used for the request (e.g., GET, POST).
   * @param route - The route or endpoint that was accessed.
   * @param statusCode - The HTTP status code returned by the request.
   * @param durationInSeconds - The duration of the request in seconds.
   */

  public recordHttpRequestDuration(method: string, route: string, statusCode: number, durationInSeconds: number): void {
    this.httpRequestDurationHistogram.labels(method, route, statusCode.toString()).observe(durationInSeconds);

    this.httpRequestDurationSummary.labels(method, route, statusCode.toString()).observe(durationInSeconds);
  }
}
