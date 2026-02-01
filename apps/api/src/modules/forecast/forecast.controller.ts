import { Controller, Get, Post, Body, Param, UseGuards } from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { ForecastService } from "./forecast.service"
import { ForecastChatDto } from "./dto"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"

@ApiTags("Forecast")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/forecast")
export class ForecastController {
    constructor(private forecastService: ForecastService) {}

    @Get(":symbol")
    @ApiOperation({ summary: "Get forecast for symbol" })
    async getForecast(@Param("symbol") symbol: string) {
        return this.forecastService.getForecast(symbol)
    }

    @Post("chat")
    @ApiOperation({ summary: "Chat: ask about forecast" })
    async chat(@Body() dto: ForecastChatDto) {
        return this.forecastService.chatForecast(dto.message)
    }
}
