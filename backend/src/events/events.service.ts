import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Event } from './event.schema';
import { Model, Types } from 'mongoose';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { SearchEventsDto } from './dto/search-events.dto';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<Event>,
  ) {}

  async create(dto: CreateEventDto, organizerId: string): Promise<Event> {
    const event = new this.eventModel({
      title: dto.title,
      description: dto.description,
      date: dto.date,
      category: dto.category,
      location_type: 'Point',
      location_coordinates: [dto.location_lng, dto.location_lat],
      organizer_id: new Types.ObjectId(organizerId),
    });
    return event.save();
  }

  
async findAll(): Promise<Event[]> {
  return this.eventModel.find().sort({ date: 1 }).exec();
}

async findById(id: string): Promise<Event> {
  if (!Types.ObjectId.isValid(id)) {
    throw new NotFoundException({ success: false, message: 'Event not found' });
  }
  const event = await this.eventModel.findById(id).exec();
  if (!event) {
    throw new NotFoundException({ success: false, message: 'Event not found' });
  }
  return event;
}

async update(id: string, dto: UpdateEventDto, userId: string): Promise<Event> {
    const event = await this.findById(id);
    if (event.organizer_id.toString() !== userId) {
      throw new NotFoundException({ success: false, message: 'Event not found' });
    }

    if (dto.location_lat !== undefined && dto.location_lng !== undefined) {
      (event as any).location_coordinates = [dto.location_lng, dto.location_lat];
    }

    if (dto.title !== undefined) event.title = dto.title;
    if (dto.description !== undefined) event.description = dto.description;
    if (dto.date !== undefined) (event as any).date = dto.date as any;
    if (dto.category !== undefined) event.category = dto.category;

    return event.save();
  }

  async remove(id: string, userId: string): Promise<void> {
    const event = await this.findById(id);
    if (event.organizer_id.toString() !== userId) {
      throw new NotFoundException({ success: false, message: 'Event not found' });
    }
    await this.eventModel.deleteOne({ _id: id }).exec();
  }

  async searchNearby(dto: SearchEventsDto): Promise<Event[]> {
    const radiusKm = dto.radius_km ?? 10;
    const maxKm = 100;
    const minKm = 1;
    const effectiveRadius = Math.max(minKm, Math.min(maxKm, radiusKm));
    const radiusInMeters = effectiveRadius * 1000;

    return this.eventModel
      .find({
        location_coordinates: {
          $nearSphere: {
            $geometry: {
              type: 'Point',
              coordinates: [dto.location_lng, dto.location_lat],
            },
            $maxDistance: radiusInMeters,
          },
        },
      })
      .exec();
  }
}