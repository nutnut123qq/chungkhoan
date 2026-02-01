import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { TradingBoardService } from "./trading-board.service"
import { CreateLayoutDto, UpdateLayoutDto } from "./dto"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"
import { CurrentUser } from "../auth/decorators/current-user.decorator"

@ApiTags("Trading Board")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/trading-board")
export class TradingBoardController {
    constructor(private tradingBoardService: TradingBoardService) {}

    @Get("tickers")
    @ApiOperation({ summary: "List tickers with filters" })
    async getTickers(
        @CurrentUser("userId") userId: string,
        @Query("exchange") exchange?: string,
        @Query("index") index?: string,
        @Query("industry") industry?: string,
        @Query("watchlistIds") watchlistIds?: string,
    ) {
        const watchlistSymbols = watchlistIds
            ? await this.tradingBoardService.getWatchlistSymbols(
                  userId,
                  watchlistIds.split(",").filter(Boolean),
              )
            : undefined
        return this.tradingBoardService.getTickers({
            exchange,
            index,
            industry,
            watchlistSymbols,
        })
    }

    @Get("quotes")
    @ApiOperation({ summary: "Get quotes for symbols" })
    async getQuotes(@Query("symbols") symbols: string) {
        const list = symbols ? symbols.split(",").map((s) => s.trim()).filter(Boolean) : []
        return this.tradingBoardService.getQuotes(list)
    }

    @Get("columns")
    @ApiOperation({ summary: "Get default column config" })
    getColumns() {
        return this.tradingBoardService.getDefaultColumns()
    }

    @Get("layouts")
    @ApiOperation({ summary: "List layouts" })
    async getLayouts(@CurrentUser("userId") userId: string) {
        return this.tradingBoardService.getLayouts(userId)
    }

    @Post("layouts")
    @ApiOperation({ summary: "Create layout" })
    async createLayout(
        @CurrentUser("userId") userId: string,
        @Body() dto: CreateLayoutDto,
    ) {
        return this.tradingBoardService.createLayout(
            userId,
            dto.name,
            dto.columns,
            dto.isDefault,
        )
    }

    @Patch("layouts/:id")
    @ApiOperation({ summary: "Update layout" })
    async updateLayout(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body() dto: UpdateLayoutDto,
    ) {
        return this.tradingBoardService.updateLayout(userId, id, dto)
    }

    @Delete("layouts/:id")
    @ApiOperation({ summary: "Delete layout" })
    async deleteLayout(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
    ) {
        return this.tradingBoardService.deleteLayout(userId, id)
    }
}
