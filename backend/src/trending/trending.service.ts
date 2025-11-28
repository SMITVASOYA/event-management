import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { RsvpService } from '../rsvp/rsvp.service';
import { EventsService } from '../events/events.service';
import { InjectModel } from '@nestjs/mongoose';
import { Rsvp } from '../rsvp/rsvp.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class TrendingService {
  constructor(
    private readonly redisService: RedisService,
    private readonly eventsService: EventsService,
    @InjectModel(Rsvp.name) private rsvpModel: Model<Rsvp>,
  ) {}

  async computeTrending() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const rows = await this.rsvpModel.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: '$event_id', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const events = [];
    for (const r of rows) {
      const event = await this.eventsService.findById((r._id as Types.ObjectId).toString());
      events.push({ event, rsvp_count: r.count });
    }

    await this.redisService.set('trending_events', JSON.stringify(events), 60 * 5); // 5 minutes

    return events;
  }

  async getTrending() {
    const cached = await this.redisService.get('trending_events');
    if (cached) {
      return JSON.parse(cached);
    }
    return this.computeTrending();
  }
}