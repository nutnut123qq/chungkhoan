import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
} from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { WatchlistService } from "./watchlist.service"
import { CreateWatchlistDto, UpdateWatchlistDto, AddTickerDto } from "./dto"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"
import { CurrentUser } from "../auth/decorators/current-user.decorator"

@ApiTags("Watchlist")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/watchlists")
export class WatchlistController {
    constructor(private watchlistService: WatchlistService) {}

    @Get()
    @ApiOperation({ summary: "List watchlists" })
    async findAll(@CurrentUser("userId") userId: string) {
        return this.watchlistService.findAll(userId)
    }

    @Post()
    @ApiOperation({ summary: "Create watchlist" })
    async create(
        @CurrentUser("userId") userId: string,
        @Body() dto: CreateWatchlistDto,
    ) {
        return this.watchlistService.create(userId, dto)
    }

    @Patch(":id")
    @ApiOperation({ summary: "Update watchlist" })
    async update(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body() dto: UpdateWatchlistDto,
    ) {
        return this.watchlistService.update(userId, id, dto)
    }

    @Delete(":id")
    @ApiOperation({ summary: "Delete watchlist" })
    async remove(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
    ) {
        return this.watchlistService.remove(userId, id)
    }

    @Post(":id/tickers")
    @ApiOperation({ summary: "Add ticker to watchlist" })
    async addTicker(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body() dto: AddTickerDto,
    ) {
        return this.watchlistService.addTicker(userId, id, dto.tickerSymbol)
    }

    @Delete(":id/tickers/:tickerSymbol")
    @ApiOperation({ summary: "Remove ticker from watchlist" })
    async removeTicker(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Param("tickerSymbol") tickerSymbol: string,
    ) {
        return this.watchlistService.removeTicker(userId, id, tickerSymbol)
    }
}
