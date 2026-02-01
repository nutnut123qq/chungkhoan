import { Module } from "@nestjs/common"
import { APP_GUARD } from "@nestjs/core"
import { EnvModule } from "@modules/env"
import { StockMongoDbModule } from "@modules/databases/mongodb/stock"
import { AuthModule } from "./modules/auth/auth.module"
import { WatchlistModule } from "./modules/watchlist/watchlist.module"
import { TradingBoardModule } from "./modules/trading-board/trading-board.module"
import { ChartModule } from "./modules/chart/chart.module"
import { AlertsModule } from "./modules/alerts/alerts.module"
import { ReportsModule } from "./modules/reports/reports.module"
import { NewsModule } from "./modules/news/news.module"
import { EventsModule } from "./modules/events/events.module"
import { IndicatorsModule } from "./modules/indicators/indicators.module"
import { ForecastModule } from "./modules/forecast/forecast.module"
import { LayoutModule } from "./modules/layout/layout.module"
import { WorkspaceModule } from "./modules/workspace/workspace.module"
import { JwtAuthGuard } from "./modules/auth/strategies/jwt-auth.guard"

@Module({
    imports: [
        EnvModule.forRoot(),
        StockMongoDbModule.forRoot(),
        AuthModule,
        WatchlistModule,
        TradingBoardModule,
        ChartModule,
        AlertsModule,
        ReportsModule,
        NewsModule,
        EventsModule,
        IndicatorsModule,
        ForecastModule,
        LayoutModule,
        WorkspaceModule,
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
    ],
})
export class AppModule {}
