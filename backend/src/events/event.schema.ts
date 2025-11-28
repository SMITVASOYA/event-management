import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Event extends Document {
  @Prop({ required: true })
  title: string;

  @Prop()
  description: string;

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  category: string;

  @Prop({ type: { type: String, enum: ['Point'], default: 'Point' } })
  location_type: string;

  @Prop({ type: [Number], index: '2dsphere', required: true })
  location_coordinates: number[];

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  organizer_id: Types.ObjectId;
}

export const EventSchema = SchemaFactory.createForClass(Event);

EventSchema.index({ location_coordinates: '2dsphere' });