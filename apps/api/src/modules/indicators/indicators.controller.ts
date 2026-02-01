import { Controller, Get, Param, UseGuards } from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { IndicatorsService } from "./indicators.service"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"

@ApiTags("Indicators")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/indicators")
export class IndicatorsController {
    constructor(private indicatorsService: IndicatorsService) {}

    @Get(":symbol")
    @ApiOperation({ summary: "Get all indicators + trend" })
    async getIndicators(@Param("symbol") symbol: string) {
        return this.indicatorsService.getIndicators(symbol)
    }

    @Get(":symbol/ma")
    @ApiOperation({ summary: "Get MA" })
    async getMA(@Param("symbol") symbol: string) {
        return this.indicatorsService.getMA(symbol)
    }

    @Get(":symbol/rsi")
    @ApiOperation({ summary: "Get RSI" })
    async getRSI(@Param("symbol") symbol: string) {
        return this.indicatorsService.getRSI(symbol)
    }

    @Get(":symbol/macd")
    @ApiOperation({ summary: "Get MACD" })
    async getMACD(@Param("symbol") symbol: string) {
        return this.indicatorsService.getMACD(symbol)
    }
}
