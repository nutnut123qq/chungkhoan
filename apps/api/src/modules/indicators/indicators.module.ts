import { Module } from "@nestjs/common"
import { IndicatorsController } from "./indicators.controller"
import { IndicatorsService } from "./indicators.service"
import { ChartModule } from "../chart/chart.module"

@Module({
    imports: [ChartModule],
    controllers: [IndicatorsController],
    providers: [IndicatorsService],
})
export class IndicatorsModule {}
