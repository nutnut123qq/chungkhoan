import { Module } from "@nestjs/common"
import { AlertsController } from "./alerts.controller"
import { AlertsService } from "./alerts.service"
import { GeminiService } from "./services/gemini.service"

@Module({
    controllers: [AlertsController],
    providers: [AlertsService, GeminiService],
})
export class AlertsModule {}
