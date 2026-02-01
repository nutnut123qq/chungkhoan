import { DynamicModule, Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { envConfig } from "@modules/env"
import {
    InvestorUser,
    InvestorUserSchemaClass,
    RefreshToken,
    RefreshTokenSchemaClass,
    StockTicker,
    StockTickerSchemaClass,
    Watchlist,
    WatchlistSchemaClass,
    TradingBoardLayout,
    TradingBoardLayoutSchemaClass,
    ChartSetup,
    ChartSetupSchemaClass,
    Alert,
    AlertSchemaClass,
    AlertTrigger,
    AlertTriggerSchemaClass,
    FinancialReport,
    FinancialReportSchemaClass,
    News,
    NewsSchemaClass,
    CorporateEvent,
    CorporateEventSchemaClass,
    AnalysisReport,
    AnalysisReportSchemaClass,
    ReportQASession,
    ReportQASessionSchemaClass,
    StockForecast,
    StockForecastSchemaClass,
    ViewLayout,
    ViewLayoutSchemaClass,
    Workspace,
    WorkspaceSchemaClass,
    WorkspaceChatMessage,
    WorkspaceChatMessageSchemaClass,
    SharedWatchlist,
    SharedWatchlistSchemaClass,
    SharedLayout,
    SharedLayoutSchemaClass,
} from "./schemas"

export const STOCK_CONNECTION_NAME = "stock"

@Module({})
export class StockMongoDbModule {
    static forRoot(): DynamicModule {
        const { host, port, username, password, dbName } =
            envConfig().databases.mongoose.stock
        const auth = username && password ? `${username}:${password}@` : ""
        const url = `mongodb://${auth}${host}:${port}`

        return {
            module: StockMongoDbModule,
            imports: [
                MongooseModule.forRoot(url, {
                    dbName,
                    connectionName: STOCK_CONNECTION_NAME,
                }),
                MongooseModule.forFeature(
                    [
                        { name: InvestorUser.name, schema: InvestorUserSchemaClass },
                        { name: RefreshToken.name, schema: RefreshTokenSchemaClass },
                        { name: StockTicker.name, schema: StockTickerSchemaClass },
                        { name: Watchlist.name, schema: WatchlistSchemaClass },
                        { name: TradingBoardLayout.name, schema: TradingBoardLayoutSchemaClass },
                        { name: ChartSetup.name, schema: ChartSetupSchemaClass },
                        { name: Alert.name, schema: AlertSchemaClass },
                        { name: AlertTrigger.name, schema: AlertTriggerSchemaClass },
                        { name: FinancialReport.name, schema: FinancialReportSchemaClass },
                        { name: News.name, schema: NewsSchemaClass },
                        { name: CorporateEvent.name, schema: CorporateEventSchemaClass },
                        { name: AnalysisReport.name, schema: AnalysisReportSchemaClass },
                        { name: ReportQASession.name, schema: ReportQASessionSchemaClass },
                        { name: StockForecast.name, schema: StockForecastSchemaClass },
                        { name: ViewLayout.name, schema: ViewLayoutSchemaClass },
                        { name: Workspace.name, schema: WorkspaceSchemaClass },
                        { name: WorkspaceChatMessage.name, schema: WorkspaceChatMessageSchemaClass },
                        { name: SharedWatchlist.name, schema: SharedWatchlistSchemaClass },
                        { name: SharedLayout.name, schema: SharedLayoutSchemaClass },
                    ],
                    STOCK_CONNECTION_NAME,
                ),
            ],
            exports: [MongooseModule],
        }
    }
}
