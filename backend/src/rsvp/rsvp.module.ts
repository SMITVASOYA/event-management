import { Module } from '@nestjs/common';
import { RsvpService } from './rsvp.service';
import { RsvpController } from './rsvp.controller';
import { RsvpListController } from './rsvp-list.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Rsvp, RsvpSchema } from './rsvp.schema';
import { EventsModule } from '../events/events.module';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Rsvp.name, schema: RsvpSchema }]),
    EventsModule,
    UsersModule,
    MailModule,
    RealtimeModule,
  ],
  providers: [RsvpService],
  controllers: [RsvpController, RsvpListController],
  exports: [RsvpService],
})
export class RsvpModule {}