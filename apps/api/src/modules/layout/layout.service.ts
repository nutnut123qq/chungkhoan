import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { ViewLayout } from "@modules/databases/mongodb/stock"
import { randomBytes } from "crypto"

@Injectable()
export class LayoutService {
    constructor(
        @InjectModel(ViewLayout.name, "stock")
        private layoutModel: Model<ViewLayout>,
    ) {}

    async getLayouts(userId: string) {
        return this.layoutModel.find({ userId }).sort({ createdAt: -1 }).lean()
    }

    async create(
        userId: string,
        name: string,
        modules: { id: string; visible?: boolean; size?: object; position?: object }[],
    ) {
        return this.layoutModel.create({
            userId,
            name,
            modules: modules.map((m) => ({
                id: m.id,
                visible: m.visible ?? true,
                size: m.size,
                position: m.position,
            })),
        })
    }

    async update(
        userId: string,
        id: string,
        updates: {
            name?: string
            modules?: { id: string; visible?: boolean; size?: object; position?: object }[]
        },
    ) {
        const layout = await this.ensureOwnership(userId, id)
        if (updates.name !== undefined) layout.name = updates.name
        if (updates.modules !== undefined) {
            layout.modules = updates.modules.map((m) => ({
                id: m.id,
                visible: m.visible ?? true,
                size: m.size,
                position: m.position,
            }))
        }
        await layout.save()
        return layout
    }

    async remove(userId: string, id: string) {
        await this.ensureOwnership(userId, id)
        await this.layoutModel.deleteOne({ _id: id })
        return { message: "Layout deleted" }
    }

    async createShareCode(userId: string, id: string) {
        const layout = await this.ensureOwnership(userId, id)
        const shareCode = randomBytes(8).toString("hex")
        layout.shareCode = shareCode
        layout.isPublic = true
        await layout.save()
        return { shareCode }
    }

    async importByShareCode(userId: string, shareCode: string) {
        const source = await this.layoutModel
            .findOne({ shareCode, isPublic: true })
            .lean()
        if (!source) throw new NotFoundException("Layout not found or not shared")

        return this.layoutModel.create({
            userId,
            name: `${source.name} (imported)`,
            modules: source.modules,
        })
    }

    private async ensureOwnership(userId: string, id: string) {
        const layout = await this.layoutModel.findById(id)
        if (!layout) throw new NotFoundException("Layout not found")
        if (layout.userId.toString() !== userId) {
            throw new ForbiddenException("Access denied")
        }
        return layout
    }
}
