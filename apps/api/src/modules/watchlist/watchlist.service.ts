import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { Watchlist } from "@modules/databases/mongodb/stock"
import { CreateWatchlistDto, UpdateWatchlistDto } from "./dto"

@Injectable()
export class WatchlistService {
    constructor(
        @InjectModel(Watchlist.name, "stock")
        private watchlistModel: Model<Watchlist>,
    ) {}

    async findAll(userId: string) {
        return this.watchlistModel
            .find({ userId })
            .sort({ order: 1 })
            .lean()
    }

    async create(userId: string, dto: CreateWatchlistDto) {
        const maxOrder = await this.watchlistModel
            .findOne({ userId })
            .sort({ order: -1 })
            .select("order")
        const order = dto.order ?? (maxOrder ? maxOrder.order + 1 : 0)

        return this.watchlistModel.create({
            userId,
            name: dto.name,
            tickerSymbols: [],
            order,
        })
    }

    async update(userId: string, id: string, dto: UpdateWatchlistDto) {
        const watchlist = await this.ensureOwnership(userId, id)
        if (dto.name !== undefined) watchlist.name = dto.name
        if (dto.order !== undefined) watchlist.order = dto.order
        await watchlist.save()
        return watchlist
    }

    async remove(userId: string, id: string) {
        await this.ensureOwnership(userId, id)
        await this.watchlistModel.deleteOne({ _id: id })
        return { message: "Watchlist deleted" }
    }

    async addTicker(userId: string, id: string, tickerSymbol: string) {
        const watchlist = await this.ensureOwnership(userId, id)
        if (!watchlist.tickerSymbols.includes(tickerSymbol)) {
            watchlist.tickerSymbols.push(tickerSymbol)
            await watchlist.save()
        }
        return watchlist
    }

    async removeTicker(userId: string, id: string, tickerSymbol: string) {
        const watchlist = await this.ensureOwnership(userId, id)
        watchlist.tickerSymbols = watchlist.tickerSymbols.filter(
            (s) => s !== tickerSymbol,
        )
        await watchlist.save()
        return watchlist
    }

    private async ensureOwnership(userId: string, id: string) {
        const watchlist = await this.watchlistModel.findById(id)
        if (!watchlist) throw new NotFoundException("Watchlist not found")
        if (watchlist.userId.toString() !== userId) {
            throw new ForbiddenException("Access denied")
        }
        return watchlist
    }
}
