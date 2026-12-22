import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { MonitoringService } from './monitoring.service';

@Injectable()
export class MonitoringInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  constructor(private readonly monitoring: MonitoringService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const httpCtx = context.switchToHttp();
    const req = httpCtx.getRequest<Request & { requestId?: string }>();
    const res = httpCtx.getResponse<Response>();

    const requestId =
      (req.headers['x-request-id'] as string | undefined) || randomUUID();
    req.requestId = requestId;
    res.setHeader('x-request-id', requestId);

    const started = performance.now();
    this.monitoring.incrementActive();

    const finalize = (statusCode: number) => {
      const durationMs = Math.round((performance.now() - started) * 100) / 100;
      this.monitoring.decrementActive();
      this.monitoring.recordRequest({
        method: req.method,
        path: req.originalUrl || req.url,
        statusCode,
        durationMs,
        requestId,
      });

      if (process.env.NODE_ENV !== 'test') {
        this.logger.log(
          JSON.stringify({
            requestId,
            method: req.method,
            path: req.originalUrl || req.url,
            statusCode,
            durationMs,
          }),
        );
      }
    };

    return next.handle().pipe(
      tap({
        next: () => finalize(res.statusCode || 200),
        error: (err: any) => finalize(err?.status ?? err?.getStatus?.() ?? 500),
      }),
    );
  }
}
