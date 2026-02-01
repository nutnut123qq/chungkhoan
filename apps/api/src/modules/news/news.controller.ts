import { Controller, Get, Post, Param, Query, UseGuards } from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { NewsService } from "./news.service"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"

@ApiTags("News")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/news")
export class NewsController {
    constructor(private newsService: NewsService) {}

    @Get()
    @ApiOperation({ summary: "Get news feed" })
    async getNews(
        @Query("symbol") symbol?: string,
        @Query("from") from?: string,
        @Query("to") to?: string,
        @Query("limit") limit?: string,
    ) {
        return this.newsService.getNews(
            symbol,
            from,
            to,
            limit ? parseInt(limit, 10) : 50,
        )
    }

    @Post(":id/summarize")
    @ApiOperation({ summary: "AI summarize and assess impact" })
    async summarize(@Param("id") id: string) {
        return this.newsService.summarize(id)
    }
}
