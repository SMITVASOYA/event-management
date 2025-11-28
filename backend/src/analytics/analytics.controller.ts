import { Controller, Get, Param } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('event/:id')
  getEventAnalytics(@Param('id') id: string) {
    return this.analyticsService.getEventAnalytics(id);
  }
}