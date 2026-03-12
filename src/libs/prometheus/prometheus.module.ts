/* eslint-disable @typescript-eslint/no-magic-numbers */
import { Module } from '@nestjs/common';
import { PrometheusService } from 'src/libs/prometheus/services';
import { makeHistogramProvider, makeSummaryProvider, PrometheusModule } from '@willsoto/nestjs-prometheus';

@Module({
  imports: [
    PrometheusModule.register({
      path: '/metrics',
    }),
  ],
  providers: [
    PrometheusService,
    makeHistogramProvider({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    }),
    makeSummaryProvider({
      name: 'http_request_summary_seconds',
      help: 'Summary of HTTP request durations in seconds',
      labelNames: ['method', 'route', 'status_code'],
      percentiles: [0.01, 0.05, 0.5, 0.9, 0.95, 0.99],
    }),
  ],
  exports: [PrometheusService],
})
export class CustomPrometheusModule {}
