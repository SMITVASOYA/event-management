import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Rsvp } from './rsvp.schema';
import { Model, Types } from 'mongoose';
import { UpdateRsvpDto } from './dto/update-rsvp.dto';
import { EventsService } from '../events/events.service';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { EventsGateway } from '../realtime/events.gateway';

@Injectable()
export class RsvpService {
  constructor(
    @InjectModel(Rsvp.name) private rsvpModel: Model<Rsvp>,
    private readonly eventsService: EventsService,
    private readonly usersService: UsersService,
    private readonly mailService: MailService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async upsertRsvp(eventId: string, userId: string, dto: UpdateRsvpDto) {
    const result = await this.rsvpModel
      .findOneAndUpdate(
        { event_id: new Types.ObjectId(eventId), user_id: new Types.ObjectId(userId) },
        { status: dto.status },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .exec();

    // Compute new counts and broadcast via WebSocket
    const counts = await this.countByStatus(eventId);
    this.eventsGateway.broadcastRsvpUpdate(eventId, counts).catch(() => {});

    // Send email notification to organizer (fire and forget)
    try {
      const event = await this.eventsService.findById(eventId);
      const organizer = await this.usersService.findById(
        (event as any).organizer_id.toString(),
      );
      if (organizer) {
        this.mailService
          .sendRsvpNotification(organizer.email, event.title, dto.status)
          .catch(() => {});
      }
    } catch {
      // ignore errors in notification pipeline
    }

    return result;
  }


async getUserRsvps(userId: string) {
  const rows = await this.rsvpModel.aggregate([
    { $match: { user_id: new Types.ObjectId(userId) } },
    {
      $lookup: {
        from: 'events',
        localField: 'event_id',
        foreignField: '_id',
        as: 'event',
      },
    },
    { $unwind: '$event' },
    {
      $project: {
        _id: 0,
        status: 1,
        event: 1,
      },
    },
  ]);

  const result: any = {
    going: [],
    interested: [],
    'not-going': [],
  };

  for (const row of rows) {
    if (result[row.status]) {
      result[row.status].push(row.event);
    }
  }

  return result;
}

  async countByStatus(eventId: string) {
    const rows = await this.rsvpModel.aggregate([
      { $match: { event_id: new Types.ObjectId(eventId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const base: any = { going: 0, interested: 0, 'not-going': 0 };
    for (const r of rows) {
      base[r._id] = r.count;
    }
    return base;
  }
}