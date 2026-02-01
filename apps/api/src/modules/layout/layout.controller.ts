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
import { LayoutService } from "./layout.service"
import { CreateLayoutDto, UpdateLayoutDto } from "./dto"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"
import { CurrentUser } from "../auth/decorators/current-user.decorator"

@ApiTags("Layout")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/layouts")
export class LayoutController {
    constructor(private layoutService: LayoutService) {}

    @Get()
    @ApiOperation({ summary: "List layouts" })
    async getLayouts(@CurrentUser("userId") userId: string) {
        return this.layoutService.getLayouts(userId)
    }

    @Post()
    @ApiOperation({ summary: "Create layout" })
    async create(
        @CurrentUser("userId") userId: string,
        @Body() dto: CreateLayoutDto,
    ) {
        return this.layoutService.create(userId, dto.name, dto.modules)
    }

    @Patch(":id")
    @ApiOperation({ summary: "Update layout" })
    async update(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body() dto: UpdateLayoutDto,
    ) {
        return this.layoutService.update(userId, id, dto)
    }

    @Delete(":id")
    @ApiOperation({ summary: "Delete layout" })
    async remove(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
    ) {
        return this.layoutService.remove(userId, id)
    }

    @Post(":id/share")
    @ApiOperation({ summary: "Create share code" })
    async share(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
    ) {
        return this.layoutService.createShareCode(userId, id)
    }

    @Get("import/:shareCode")
    @ApiOperation({ summary: "Import layout from share code" })
    async import(
        @CurrentUser("userId") userId: string,
        @Param("shareCode") shareCode: string,
    ) {
        return this.layoutService.importByShareCode(userId, shareCode)
    }
}
