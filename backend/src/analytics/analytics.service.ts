import { Injectable } from '@nestjs/common';
import { ViewsService } from '../views/views.service';
import { RsvpService } from '../rsvp/rsvp.service';
import { WeatherService } from '../weather/weather.service';
import { EventsService } from '../events/events.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly viewsService: ViewsService,
    private readonly rsvpService: RsvpService,
    private readonly weatherService: WeatherService,
    private readonly eventsService: EventsService,
  ) {}

  async getEventAnalytics(eventId: string) {
    const [views, rsvpCounts, event] = await Promise.all([
      this.viewsService.countViews(eventId),
      this.rsvpService.countByStatus(eventId),
      this.eventsService.findById(eventId),
    ]);

    const [lng, lat] = (event as any).location_coordinates;
    const weather = await this.weatherService.getWeather(lat, lng);

    return {
      views,
      rsvp: rsvpCounts,
      weather,
    };
  }
}