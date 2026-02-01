import { Controller, Get, Post, Param, Query, UseGuards } from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { EventsService } from "./events.service"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"

@ApiTags("Events")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/events")
export class EventsController {
    constructor(private eventsService: EventsService) {}

    @Get()
    @ApiOperation({ summary: "Get events feed" })
    async getEvents(
        @Query("symbol") symbol?: string,
        @Query("limit") limit?: string,
    ) {
        return this.eventsService.getEvents(
            symbol,
            limit ? parseInt(limit, 10) : 50,
        )
    }

    @Post(":id/analyze")
    @ApiOperation({ summary: "AI analyze event impact" })
    async analyze(@Param("id") id: string) {
        return this.eventsService.analyze(id)
    }
}
