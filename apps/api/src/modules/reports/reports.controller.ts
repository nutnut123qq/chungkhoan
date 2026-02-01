import { Controller, Get, Post, Body, Param, Query, UseGuards } from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { ReportsService } from "./reports.service"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"
import { CurrentUser } from "../auth/decorators/current-user.decorator"

@ApiTags("Reports")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/reports")
export class ReportsController {
    constructor(private reportsService: ReportsService) {}

    @Get("financial/:symbol")
    @ApiOperation({ summary: "Get financial reports by symbol" })
    async getFinancial(@Param("symbol") symbol: string) {
        return this.reportsService.getFinancialBySymbol(symbol)
    }

    @Get("analysis")
    @ApiOperation({ summary: "List analysis reports" })
    async getAnalysis(
        @Query("symbol") symbol?: string,
        @Query("limit") limit?: string,
    ) {
        return this.reportsService.getAnalysisReports(
            symbol,
            limit ? parseInt(limit, 10) : 20,
        )
    }

    @Get("analysis/:id")
    @ApiOperation({ summary: "Get analysis report by ID" })
    async getAnalysisById(@Param("id") id: string) {
        return this.reportsService.getAnalysisReportById(id)
    }

    @Post("analysis/:id/qa")
    @ApiOperation({ summary: "Ask question about report" })
    async askQuestion(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body("question") question: string,
    ) {
        return this.reportsService.askReportQuestion(userId, id, question)
    }
}
