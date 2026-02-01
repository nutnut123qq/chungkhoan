import { Injectable } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { ChartSetup } from "@modules/databases/mongodb/stock"

export interface OHLCVCandle {
    time: number
    open: number
    high: number
    low: number
    close: number
    volume?: number
}

@Injectable()
export class ChartService {
    constructor(
        @InjectModel(ChartSetup.name, "stock")
        private chartSetupModel: Model<ChartSetup>,
    ) {}

    // Mock OHLCV data - in production fetch from stock API (SSI, Vietstock, etc.)
    async getOHLCV(
        symbol: string,
        timeframe: string = "1d",
    ): Promise<OHLCVCandle[]> {
        const count = timeframe === "1h" ? 168 : timeframe === "1w" ? 52 : 365
        const candles: OHLCVCandle[] = []
        let base = 80 + Math.random() * 40
        const now = Math.floor(Date.now() / 1000)
        const interval = timeframe === "1h" ? 3600 : timeframe === "1w" ? 604800 : 86400

        for (let i = count - 1; i >= 0; i--) {
            const change = (Math.random() - 0.48) * 3
            const open = base
            base = base + change
            candles.push({
                time: now - i * interval,
                open,
                high: Math.max(open, base) + Math.random() * 0.5,
                low: Math.min(open, base) - Math.random() * 0.5,
                close: base,
                volume: Math.floor(Math.random() * 1000000),
            })
        }
        return candles
    }

    async getSetup(userId: string, tickerSymbol: string) {
        return this.chartSetupModel
            .findOne({ userId, tickerSymbol })
            .lean()
    }

    async saveSetup(
        userId: string,
        tickerSymbol: string,
        data: {
            chartConfig?: Record<string, unknown>
            drawings?: unknown[]
            indicators?: unknown[]
        },
    ) {
        return this.chartSetupModel.findOneAndUpdate(
            { userId, tickerSymbol },
            {
                $set: {
                    ...data,
                    updatedAt: new Date(),
                },
            },
            { upsert: true, new: true },
        )
    }
}
