import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
} from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { WorkspaceService } from "./workspace.service"
import { CreateWorkspaceDto, SendMessageDto } from "./dto"
import { JwtAuthGuard } from "../auth/strategies/jwt-auth.guard"
import { CurrentUser } from "../auth/decorators/current-user.decorator"

@ApiTags("Workspace")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("v1/workspaces")
export class WorkspaceController {
    constructor(private workspaceService: WorkspaceService) {}

    @Get()
    @ApiOperation({ summary: "List workspaces" })
    async getWorkspaces(@CurrentUser("userId") userId: string) {
        return this.workspaceService.getWorkspaces(userId)
    }

    @Post()
    @ApiOperation({ summary: "Create workspace" })
    async create(
        @CurrentUser("userId") userId: string,
        @Body() dto: CreateWorkspaceDto,
    ) {
        return this.workspaceService.create(userId, dto.name)
    }

    @Patch(":id")
    @ApiOperation({ summary: "Update workspace" })
    async update(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body() dto: { name?: string; members?: { userId: string; role: string }[] },
    ) {
        return this.workspaceService.update(userId, id, dto)
    }

    @Get(":id/chat")
    @ApiOperation({ summary: "Get chat history" })
    async getChat(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Query("limit") limit?: string,
        @Query("before") before?: string,
    ) {
        return this.workspaceService.getChat(
            id,
            userId,
            limit ? parseInt(limit, 10) : 50,
            before,
        )
    }

    @Post(":id/chat")
    @ApiOperation({ summary: "Send message" })
    async sendMessage(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
        @Body() dto: SendMessageDto,
    ) {
        return this.workspaceService.sendMessage(id, userId, dto.content)
    }

    @Get(":id/watchlists")
    @ApiOperation({ summary: "Get shared watchlists" })
    async getWatchlists(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
    ) {
        return this.workspaceService.getSharedWatchlists(id, userId)
    }

    @Get(":id/layouts")
    @ApiOperation({ summary: "Get shared layouts" })
    async getLayouts(
        @CurrentUser("userId") userId: string,
        @Param("id") id: string,
    ) {
        return this.workspaceService.getSharedLayouts(id, userId)
    }
}
