import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { RsvpService } from './rsvp.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('rsvp')
export class RsvpListController {
  constructor(private readonly rsvpService: RsvpService) {}

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async getMyRsvps(@Req() req: any) {
    return this.rsvpService.getUserRsvps(req.user.userId);
  }
}