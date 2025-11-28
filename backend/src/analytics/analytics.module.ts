import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { ViewsModule } from '../views/views.module';
import { RsvpModule } from '../rsvp/rsvp.module';
import { WeatherModule } from '../weather/weather.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [ViewsModule, RsvpModule, WeatherModule, EventsModule],
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
})
export class AnalyticsModule {}