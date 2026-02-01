import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import {
    Workspace,
    WorkspaceChatMessage,
    SharedWatchlist,
    SharedLayout,
    Watchlist,
    ViewLayout,
} from "@modules/databases/mongodb/stock"

@Injectable()
export class WorkspaceService {
    constructor(
        @InjectModel(Workspace.name, "stock")
        private workspaceModel: Model<Workspace>,
        @InjectModel(WorkspaceChatMessage.name, "stock")
        private chatModel: Model<WorkspaceChatMessage>,
        @InjectModel(SharedWatchlist.name, "stock")
        private sharedWatchlistModel: Model<SharedWatchlist>,
        @InjectModel(SharedLayout.name, "stock")
        private sharedLayoutModel: Model<SharedLayout>,
        @InjectModel(Watchlist.name, "stock")
        private watchlistModel: Model<Watchlist>,
        @InjectModel(ViewLayout.name, "stock")
        private viewLayoutModel: Model<ViewLayout>,
    ) {}

    async getWorkspaces(userId: string) {
        return this.workspaceModel
            .find({
                $or: [
                    { ownerId: userId },
                    { "members.userId": userId },
                ],
            })
            .lean()
    }

    async create(userId: string, name: string) {
        return this.workspaceModel.create({
            name,
            ownerId: userId,
            members: [{ userId, role: "owner" }],
        })
    }

    async update(
        userId: string,
        id: string,
        updates: { name?: string; members?: { userId: string; role: string }[] },
    ) {
        const workspace = await this.ensureAccess(userId, id, ["owner", "admin"])
        if (updates.name !== undefined) workspace.name = updates.name
        if (updates.members !== undefined) {
            workspace.members = updates.members.map((m) => ({
                userId: m.userId as any,
                role: m.role,
            }))
        }
        await workspace.save()
        return workspace
    }

    async getChat(workspaceId: string, userId: string, limit = 50, before?: string) {
        await this.ensureAccess(userId, workspaceId, ["owner", "admin", "member"])
        const query: Record<string, unknown> = { workspaceId }
        if (before) query.createdAt = { $lt: new Date(before) }
        return this.chatModel
            .find(query)
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate("userId", "email")
            .lean()
    }

    async sendMessage(workspaceId: string, userId: string, content: string) {
        await this.ensureAccess(userId, workspaceId, ["owner", "admin", "member"])
        return this.chatModel.create({
            workspaceId,
            userId,
            content,
        })
    }

    async getSharedWatchlists(workspaceId: string, userId: string) {
        await this.ensureAccess(userId, workspaceId, ["owner", "admin", "member"])
        const shared = await this.sharedWatchlistModel
            .find({ workspaceId })
            .populate("watchlistId")
            .lean()
        return shared
    }

    async getSharedLayouts(workspaceId: string, userId: string) {
        await this.ensureAccess(userId, workspaceId, ["owner", "admin", "member"])
        const shared = await this.sharedLayoutModel
            .find({ workspaceId })
            .populate("layoutId")
            .lean()
        return shared
    }

    private async ensureAccess(
        userId: string,
        workspaceId: string,
        roles?: string[],
    ) {
        const workspace = await this.workspaceModel.findById(workspaceId)
        if (!workspace) throw new NotFoundException("Workspace not found")

        const isOwner = workspace.ownerId.toString() === userId
        const member = workspace.members.find(
            (m) => m.userId.toString() === userId,
        )
        const userRole = isOwner ? "owner" : member?.role

        if (!userRole) throw new ForbiddenException("Access denied")
        if (roles && !roles.includes(userRole)) {
            throw new ForbiddenException("Insufficient permissions")
        }
        return workspace
    }
}
