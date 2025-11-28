import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Delete,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { EventsService } from "./events.service";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";
import { SearchEventsDto } from "./dto/search-events.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { ViewsService } from "../views/views.service";

@Controller("events")
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly viewsService: ViewsService
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateEventDto, @Req() req: any) {
    return this.eventsService.create(dto, req.user.userId);
  }

  @Get()
  findAll() {
    return this.eventsService.findAll();
  }

  @Get("nearby")
  searchNearby(@Query() query: SearchEventsDto) {
    return this.eventsService.searchNearby(query);
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Req() req: any) {
    const ip =
      (req.headers["x-forwarded-for"] as string) ||
      req.ip ||
      req.connection?.remoteAddress;
    const ua = req.headers["user-agent"] as string;
    const userId = req.user?.userId;
    // fire and forget; don't block response on analytics tracking
    this.viewsService.trackView(id, userId, ip, ua).catch(() => {});
    return this.eventsService.findById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateEventDto,
    @Req() req: any
  ) {
    return this.eventsService.update(id, dto, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(@Param("id") id: string, @Req() req: any) {
    return this.eventsService.remove(id, req.user.userId);
  }
}
