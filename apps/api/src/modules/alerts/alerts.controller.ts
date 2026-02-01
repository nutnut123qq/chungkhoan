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
import { AlertsService } from "./alerts.service"
import { CreateAlertNlpDto, UpdateAlertDto } from "./dto"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"
import { CurrentUser } from "../auth/decorators/current-user.decorator"

@ApiTags("Alerts")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/alerts")
export class AlertsController {
    constructor(private alertsService: AlertsService) {}

    @Post("nlp")
    @ApiOperation({ summary: "Create alert via NLP" })
    async createFromNLP(
        @CurrentUser("userId") userId: string,
        @Body() dto: CreateAlertNlpDto,
    ) {
        return this.alertsService.createFromNLP(userId, dto.message)
    }

    @Get()
    @ApiOperation({ summary: "List alerts" })
    async findAll(@CurrentUser("userId") userId: string) {
        return this.alertsService.findAll(userId)
    }

    @Patch(":id")
    @ApiOperation({ summary: "Update alert" })
    async update(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body() dto: UpdateAlertDto,
    ) {
        return this.alertsService.update(userId, id, dto)
    }

    @Delete(":id")
    @ApiOperation({ summary: "Delete alert" })
    async remove(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
    ) {
        return this.alertsService.remove(userId, id)
    }

    @Get("triggered")
    @ApiOperation({ summary: "Get triggered alerts history" })
    async getTriggered(
        @CurrentUser("userId") userId: string,
        @Query("limit") limit?: string,
    ) {
        return this.alertsService.getTriggered(
            userId,
            limit ? parseInt(limit, 10) : 50,
        )
    }
}
