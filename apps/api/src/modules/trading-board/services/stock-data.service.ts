import { Injectable } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { StockTicker } from "@modules/databases/mongodb/stock"

export interface StockQuote {
    symbol: string
    price: number
    volume: number
    value: number
    change: number
    changePercent: number
    updatedAt: Date
}

@Injectable()
export class StockDataService {
    // Mock quotes when no external API - in production replace with real API
    private mockQuotes: Record<string, StockQuote> = {}

    constructor(
        @InjectModel(StockTicker.name, "stock")
        private stockTickerModel: Model<StockTicker>,
    ) {
        this.initMockQuotes()
    }

    private initMockQuotes() {
        const symbols = ["FPT", "VNM", "VHM", "VCB", "VPB", "TCB", "ACB", "MSN", "HPG", "VIC"]
        symbols.forEach((s, i) => {
            const base = 50 + Math.random() * 100
            const change = (Math.random() - 0.5) * 5
            this.mockQuotes[s] = {
                symbol: s,
                price: Math.round(base * 100) / 100,
                volume: Math.floor(Math.random() * 1000000),
                value: Math.floor(base * Math.random() * 500000),
                change: Math.round(change * 100) / 100,
                changePercent: Math.round((change / base) * 10000) / 100,
                updatedAt: new Date(),
            }
        })
    }

    async getTickers(filters: {
        exchange?: string
        index?: string
        industry?: string
        watchlistSymbols?: string[]
    }) {
        const query: Record<string, unknown> = {}
        if (filters.exchange) query.exchange = filters.exchange
        if (filters.index) query.index = filters.index
        if (filters.industry) query.industry = filters.industry
        if (filters.watchlistSymbols?.length) {
            query.symbol = { $in: filters.watchlistSymbols }
        }

        return this.stockTickerModel.find(query).sort({ symbol: 1 }).lean()
    }

    async getQuotes(symbols: string[]): Promise<StockQuote[]> {
        if (symbols.length === 0) return []
        return symbols.map((symbol) => {
            const q = this.mockQuotes[symbol]
            if (q) return q
            return {
                symbol,
                price: 0,
                volume: 0,
                value: 0,
                change: 0,
                changePercent: 0,
                updatedAt: new Date(),
            }
        })
    }

    getDefaultColumns() {
        return [
            { id: "symbol", label: "Mã CK", visible: true, order: 0 },
            { id: "price", label: "Giá", visible: true, order: 1 },
            { id: "change", label: "Thay đổi", visible: true, order: 2 },
            { id: "changePercent", label: "% Thay đổi", visible: true, order: 3 },
            { id: "volume", label: "KL", visible: true, order: 4 },
            { id: "value", label: "GT", visible: true, order: 5 },
        ]
    }
}
