import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RsvpStatus = 'going' | 'interested' | 'not-going';

@Schema({ timestamps: true })
export class Rsvp extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  event_id: Types.ObjectId;

  @Prop({ required: true, enum: ['going', 'interested', 'not-going'] })
  status: RsvpStatus;
}

export const RsvpSchema = SchemaFactory.createForClass(Rsvp);
RsvpSchema.index({ user_id: 1, event_id: 1 }, { unique: true });