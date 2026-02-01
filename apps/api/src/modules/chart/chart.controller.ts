import { Controller, Get, Put, Body, Param, Query, UseGuards } from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { ChartService } from "./chart.service"
import { SaveSetupDto } from "./dto"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"
import { CurrentUser } from "../auth/decorators/current-user.decorator"

@ApiTags("Chart")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/chart")
export class ChartController {
    constructor(private chartService: ChartService) {}

    @Get("ohlcv/:symbol")
    @ApiOperation({ summary: "Get OHLCV data for chart" })
    async getOHLCV(
        @Param("symbol") symbol: string,
        @Query("timeframe") timeframe?: string,
    ) {
        return this.chartService.getOHLCV(symbol, timeframe || "1d")
    }

    @Get("setup/:symbol")
    @ApiOperation({ summary: "Get saved chart setup" })
    async getSetup(
        @CurrentUser("userId") userId: string,
        @Param("symbol") symbol: string,
    ) {
        return this.chartService.getSetup(userId, symbol)
    }

    @Put("setup/:symbol")
    @ApiOperation({ summary: "Save chart setup" })
    async saveSetup(
        @CurrentUser("userId") userId: string,
        @Param("symbol") symbol: string,
        @Body() dto: SaveSetupDto,
    ) {
        return this.chartService.saveSetup(userId, symbol, dto)
    }
}
