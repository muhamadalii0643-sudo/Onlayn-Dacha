import { Controller, Get, Header } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MonitoringService } from './monitoring.service';

@ApiTags('Monitoring')
@Controller()
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get('health')
  @ApiOperation({ summary: 'Tizim holati (Healthcheck)' })
  @ApiResponse({ status: 200, description: 'API va maʼlumotlar bazasi ishchi holatda' })
  getHealth() {
    return this.monitoringService.getHealth();
  }

  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
  @ApiOperation({ summary: 'Prometheus formatidagi metrikalar' })
  @ApiResponse({ status: 200, description: 'Prometheus metrics text exposition' })
  getMetrics(): string {
    return this.monitoringService.getPrometheusMetrics();
  }

  @Get('monitoring/summary')
  @ApiOperation({ summary: 'Monitoring dashboard uchun batafsil JSON statistika' })
  @ApiResponse({ status: 200, description: 'Soʻrovlar, kechikish va xatoliklar statistikasi' })
  getSummary() {
    return this.monitoringService.getSummary();
  }
}
