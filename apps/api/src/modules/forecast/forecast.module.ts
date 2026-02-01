import { Module } from "@nestjs/common"
import { ForecastController } from "./forecast.controller"
import { ForecastService } from "./forecast.service"
import { ChartModule } from "../chart/chart.module"
import { IndicatorsModule } from "../indicators/indicators.module"

@Module({
    imports: [ChartModule, IndicatorsModule],
    controllers: [ForecastController],
    providers: [ForecastService],
})
export class ForecastModule {}
