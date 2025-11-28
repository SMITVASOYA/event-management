import { Controller, Get } from '@nestjs/common';
import { TrendingService } from './trending.service';

@Controller('event')
export class TrendingController {
  constructor(private readonly trendingService: TrendingService) {}

  @Get('trendings')
  getTrending() {
    return this.trendingService.getTrending();
  }
}