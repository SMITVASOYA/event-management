import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventView } from './event-view.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class ViewsService {
  constructor(
    @InjectModel(EventView.name) private viewModel: Model<EventView>,
  ) {}

  async trackView(eventId: string, userId?: string, ip?: string, userAgent?: string) {
    const view = new this.viewModel({
      event_id: new Types.ObjectId(eventId),
      user_id: userId ? new Types.ObjectId(userId) : undefined,
      ip,
      user_agent: userAgent,
    });
    return view.save();
  }

  async countViews(eventId: string) {
    return this.viewModel.countDocuments({ event_id: new Types.ObjectId(eventId) }).exec();
  }
}