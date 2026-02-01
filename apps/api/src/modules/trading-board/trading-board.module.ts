import { Module, OnModuleInit } from "@nestjs/common"
import { InjectConnection } from "@nestjs/mongoose"
import { Connection } from "mongoose"
import { STOCK_CONNECTION_NAME } from "@modules/databases/mongodb/stock"
import { TradingBoardController } from "./trading-board.controller"
import { TradingBoardService } from "./trading-board.service"
import { StockDataService } from "./services/stock-data.service"

const SAMPLE_TICKERS = [
    { symbol: "FPT", name: "FPT Corporation", exchange: "HOSE", index: "VN30", industry: "technology" },
    { symbol: "VNM", name: "Vinamilk", exchange: "HOSE", index: "VN30", industry: "consumer" },
    { symbol: "VHM", name: "Vinhomes", exchange: "HOSE", index: "VN30", industry: "real_estate" },
    { symbol: "VCB", name: "Vietcombank", exchange: "HOSE", index: "VN30", industry: "banking" },
    { symbol: "VPB", name: "VPBank", exchange: "HOSE", index: "VN30", industry: "banking" },
    { symbol: "TCB", name: "Techcombank", exchange: "HOSE", index: "VN30", industry: "banking" },
    { symbol: "ACB", name: "Asia Commercial Bank", exchange: "HOSE", index: "VN100", industry: "banking" },
    { symbol: "MSN", name: "Masan Group", exchange: "HOSE", index: "VN30", industry: "consumer" },
    { symbol: "HPG", name: "Hoa Phat Group", exchange: "HOSE", index: "VN30", industry: "steel" },
    { symbol: "VIC", name: "Vingroup", exchange: "HOSE", index: "VN30", industry: "real_estate" },
]

@Module({
    imports: [],
    controllers: [TradingBoardController],
    providers: [TradingBoardService, StockDataService],
})
export class TradingBoardModule implements OnModuleInit {
    constructor(
        @InjectConnection(STOCK_CONNECTION_NAME) private connection: Connection,
    ) {}

    async onModuleInit() {
        const coll = this.connection.collection("stock_tickers")
        const count = await coll.countDocuments()
        if (count === 0) {
            await coll.insertMany(SAMPLE_TICKERS)
            console.log("[Stock] Seeded sample tickers")
        }
    }
}
