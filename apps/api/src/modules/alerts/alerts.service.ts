import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { Alert, AlertTrigger } from "@modules/databases/mongodb/stock"
import { GeminiService } from "./services/gemini.service"
import { UpdateAlertDto } from "./dto"

@Injectable()
export class AlertsService {
    constructor(
        @InjectModel(Alert.name, "stock")
        private alertModel: Model<Alert>,
        @InjectModel(AlertTrigger.name, "stock")
        private triggerModel: Model<AlertTrigger>,
        private geminiService: GeminiService,
    ) {}

    async createFromNLP(userId: string, message: string) {
        const parsed = await this.geminiService.parseAlertFromNLP(message)
        if (!parsed) throw new Error("Could not parse alert from message")

        return this.alertModel.create({
            userId,
            type: parsed.type,
            tickerSymbol: parsed.tickerSymbol,
            conditions: parsed.conditions,
            channels: ["web"],
            isActive: true,
        })
    }

    async findAll(userId: string) {
        return this.alertModel.find({ userId }).sort({ createdAt: -1 }).lean()
    }

    async update(userId: string, id: string, dto: UpdateAlertDto) {
        const alert = await this.ensureOwnership(userId, id)
        if (dto.tickerSymbol !== undefined) alert.tickerSymbol = dto.tickerSymbol
        if (dto.conditions !== undefined) alert.conditions = dto.conditions
        if (dto.channels !== undefined) alert.channels = dto.channels as ("web" | "slack" | "telegram")[]
        if (dto.isActive !== undefined) alert.isActive = dto.isActive
        await alert.save()
        return alert
    }

    async remove(userId: string, id: string) {
        await this.ensureOwnership(userId, id)
        await this.alertModel.deleteOne({ _id: id })
        return { message: "Alert deleted" }
    }

    async getTriggered(userId: string, limit = 50) {
        const alerts = await this.alertModel.find({ userId }).select("_id")
        const alertIds = alerts.map((a) => a.id)
        return this.triggerModel
            .find({ alertId: { $in: alertIds } })
            .sort({ triggeredAt: -1 })
            .limit(limit)
            .lean()
    }

    private async ensureOwnership(userId: string, id: string) {
        const alert = await this.alertModel.findById(id)
        if (!alert) throw new NotFoundException("Alert not found")
        if (alert.userId.toString() !== userId) {
            throw new ForbiddenException("Access denied")
        }
        return alert
    }
}
