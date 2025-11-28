import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { RsvpService } from './rsvp.service';
import { UpdateRsvpDto } from './dto/update-rsvp.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('events/:eventId/rsvp')
export class RsvpController {
  constructor(private readonly rsvpService: RsvpService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async upsert(
    @Param('eventId') eventId: string,
    @Body() dto: UpdateRsvpDto,
    @Req() req: any,
  ) {
    const rsvp = await this.rsvpService.upsertRsvp(
      eventId,
      req.user.userId,
      dto,
    );
    return { rsvp };
  }
}