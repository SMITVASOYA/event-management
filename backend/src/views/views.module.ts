import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventView, EventViewSchema } from './event-view.schema';
import { ViewsService } from './views.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: EventView.name, schema: EventViewSchema }])],
  providers: [ViewsService],
  exports: [ViewsService],
})
export class ViewsModule {}