import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

export interface RouteStat {
  route: string;
  count: number;
  errors: number;
  avgDurationMs: number;
}

@Injectable()
export class MonitoringService {
  private readonly startedAt = Date.now();
  private totalRequests = 0;
  private totalErrors = 0;
  private totalDurationMs = 0;
  private activeRequests = 0;
  private readonly statusCounts: Record<string, number> = {};
  private readonly routeMetrics = new Map<
    string,
    { count: number; errors: number; totalDurationMs: number }
  >();
  private readonly recentErrors: Array<{
    timestamp: string;
    method: string;
    path: string;
    statusCode: number;
    requestId: string;
  }> = [];

  constructor(private readonly db: DatabaseService) {}

  incrementActive(): void {
    this.activeRequests += 1;
  }

  decrementActive(): void {
    this.activeRequests = Math.max(0, this.activeRequests - 1);
  }

  recordRequest(params: {
    method: string;
    path: string;
    statusCode: number;
    durationMs: number;
    requestId: string;
  }): void {
    const { method, path, statusCode, durationMs, requestId } = params;
    this.totalRequests += 1;
    this.totalDurationMs += durationMs;

    const statusBucket = `${Math.floor(statusCode / 100)}xx`;
    this.statusCounts[statusBucket] = (this.statusCounts[statusBucket] ?? 0) + 1;

    if (statusCode >= 400) {
      this.totalErrors += 1;
      this.recentErrors.unshift({
        timestamp: new Date().toISOString(),
        method,
        path,
        statusCode,
        requestId,
      });
      if (this.recentErrors.length > 20) {
        this.recentErrors.pop();
      }
    }

    const normalizedPath = path.split('?')[0];
    const key = `${method} ${normalizedPath}`;
    const prev = this.routeMetrics.get(key) ?? {
      count: 0,
      errors: 0,
      totalDurationMs: 0,
    };
    prev.count += 1;
    if (statusCode >= 400) {
      prev.errors += 1;
    }
    prev.totalDurationMs += durationMs;
    this.routeMetrics.set(key, prev);
  }

  getHealth() {
    const mem = process.memoryUsage();
    const state = this.db.getState();
    return {
      status: 'ok',
      service: 'onlayndacha-api',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000),
      timestamp: new Date().toISOString(),
      database: {
        status: 'connected',
        mode: this.db.getMode(),
        filePath: this.db.getDatabaseFilePath(),
        dachasCount: state.dachas.length,
        bookingsCount: state.bookings.length,
        usersCount: state.users.length,
      },
      memory: {
        rssMb: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
        heapUsedMb: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
        heapTotalMb: Math.round((mem.heapTotal / 1024 / 1024) * 100) / 100,
      },
    };
  }

  getSummary() {
    const avgLatency =
      this.totalRequests > 0
        ? Math.round((this.totalDurationMs / this.totalRequests) * 100) / 100
        : 0;
    const errorRate =
      this.totalRequests > 0
        ? Math.round((this.totalErrors / this.totalRequests) * 10000) / 100
        : 0;

    const topRoutes: RouteStat[] = Array.from(this.routeMetrics.entries())
      .map(([route, val]) => ({
        route,
        count: val.count,
        errors: val.errors,
        avgDurationMs:
          val.count > 0
            ? Math.round((val.totalDurationMs / val.count) * 100) / 100
            : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      ...this.getHealth(),
      requests: {
        total: this.totalRequests,
        active: this.activeRequests,
        errors: this.totalErrors,
        errorRatePercent: errorRate,
        avgLatencyMs: avgLatency,
        byStatus: this.statusCounts,
      },
      topRoutes,
      recentErrors: this.recentErrors,
    };
  }

  getPrometheusMetrics(): string {
    const mem = process.memoryUsage();
    const state = this.db.getState();
    const avgLatency =
      this.totalRequests > 0 ? this.totalDurationMs / this.totalRequests : 0;

    const lines = [
      '# HELP onlayndacha_http_requests_total Total number of HTTP requests processed',
      '# TYPE onlayndacha_http_requests_total counter',
      `onlayndacha_http_requests_total ${this.totalRequests}`,
      '# HELP onlayndacha_http_errors_total Total number of HTTP 4xx/5xx responses',
      '# TYPE onlayndacha_http_errors_total counter',
      `onlayndacha_http_errors_total ${this.totalErrors}`,
      '# HELP onlayndacha_http_active_requests Current in-flight HTTP requests',
      '# TYPE onlayndacha_http_active_requests gauge',
      `onlayndacha_http_active_requests ${this.activeRequests}`,
      '# HELP onlayndacha_http_request_duration_ms_avg Average HTTP request latency in milliseconds',
      '# TYPE onlayndacha_http_request_duration_ms_avg gauge',
      `onlayndacha_http_request_duration_ms_avg ${avgLatency.toFixed(2)}`,
      '# HELP onlayndacha_dachas_total Number of registered dachas',
      '# TYPE onlayndacha_dachas_total gauge',
      `onlayndacha_dachas_total ${state.dachas.length}`,
      '# HELP onlayndacha_bookings_total Number of bookings in system',
      '# TYPE onlayndacha_bookings_total gauge',
      `onlayndacha_bookings_total ${state.bookings.length}`,
      '# HELP process_resident_memory_bytes Resident memory size in bytes',
      '# TYPE process_resident_memory_bytes gauge',
      `process_resident_memory_bytes ${mem.rss}`,
    ];

    return `${lines.join('\n')}\n`;
  }
}
