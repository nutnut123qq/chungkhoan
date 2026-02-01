import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { Watchlist, WatchlistSchemaClass } from "@modules/databases/mongodb/stock"
import { STOCK_CONNECTION_NAME } from "@modules/databases/mongodb/stock"
import { WatchlistController } from "./watchlist.controller"
import { WatchlistService } from "./watchlist.service"

@Module({
    imports: [
        MongooseModule.forFeature(
            [{ name: Watchlist.name, schema: WatchlistSchemaClass }],
            STOCK_CONNECTION_NAME,
        ),
    ],
    controllers: [WatchlistController],
    providers: [WatchlistService],
})
export class WatchlistModule {}
