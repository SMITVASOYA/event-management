import { Module } from '@nestjs/common';
import { TrendingService } from './trending.service';
import { TrendingController } from './trending.controller';
import { RedisModule } from '../redis/redis.module';
import { EventsModule } from '../events/events.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Rsvp, RsvpSchema } from '../rsvp/rsvp.schema';

@Module({
  imports: [
    RedisModule,
    EventsModule,
    MongooseModule.forFeature([{ name: Rsvp.name, schema: RsvpSchema }]),
  ],
  providers: [TrendingService],
  controllers: [TrendingController],
})
export class TrendingModule {}