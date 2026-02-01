import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import {
    TradingBoardLayout,
    Watchlist,
} from "@modules/databases/mongodb/stock"
import { StockDataService } from "./services/stock-data.service"

@Injectable()
export class TradingBoardService {
    constructor(
        @InjectModel(TradingBoardLayout.name, "stock")
        private layoutModel: Model<TradingBoardLayout>,
        @InjectModel(Watchlist.name, "stock")
        private watchlistModel: Model<Watchlist>,
        private stockDataService: StockDataService,
    ) {}

    async getTickers(filters: {
        exchange?: string
        index?: string
        industry?: string
        watchlistSymbols?: string[]
    }) {
        return this.stockDataService.getTickers(filters)
    }

    async getQuotes(symbols: string[]) {
        return this.stockDataService.getQuotes(symbols)
    }

    getDefaultColumns() {
        return this.stockDataService.getDefaultColumns()
    }

    async getWatchlistSymbols(
        userId: string,
        watchlistIds: string[],
    ): Promise<string[] | undefined> {
        if (watchlistIds.length === 0) return undefined
        const watchlists = await this.watchlistModel
            .find({ userId, _id: { $in: watchlistIds } })
            .select("tickerSymbols")
        const symbols = new Set<string>()
        watchlists.forEach((w) => w.tickerSymbols.forEach((s) => symbols.add(s)))
        return symbols.size > 0 ? Array.from(symbols) : undefined
    }

    async getLayouts(userId: string) {
        return this.layoutModel.find({ userId }).sort({ isDefault: -1 }).lean()
    }

    async createLayout(
        userId: string,
        name: string,
        columns: { id: string; visible: boolean; order: number }[],
        isDefault = false,
    ) {
        if (isDefault) {
            await this.layoutModel.updateMany(
                { userId },
                { $set: { isDefault: false } },
            )
        }
        return this.layoutModel.create({
            userId,
            name,
            columns,
            isDefault,
        })
    }

    async updateLayout(
        userId: string,
        id: string,
        updates: {
            name?: string
            columns?: { id: string; visible: boolean; order: number }[]
            isDefault?: boolean
        },
    ) {
        const layout = await this.ensureLayoutOwnership(userId, id)
        if (updates.name !== undefined) layout.name = updates.name
        if (updates.columns !== undefined) layout.columns = updates.columns
        if (updates.isDefault === true) {
            await this.layoutModel.updateMany(
                { userId },
                { $set: { isDefault: false } },
            )
            layout.isDefault = true
        }
        await layout.save()
        return layout
    }

    async deleteLayout(userId: string, id: string) {
        await this.ensureLayoutOwnership(userId, id)
        await this.layoutModel.deleteOne({ _id: id })
        return { message: "Layout deleted" }
    }

    private async ensureLayoutOwnership(userId: string, id: string) {
        const layout = await this.layoutModel.findById(id)
        if (!layout) throw new NotFoundException("Layout not found")
        if (layout.userId.toString() !== userId) {
            throw new ForbiddenException("Access denied")
        }
        return layout
    }
}
