import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "shared_watchlists" })
export class SharedWatchlist extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "Workspace", required: true })
    workspaceId: Types.ObjectId

    @Prop({ type: Types.ObjectId, ref: "Watchlist", required: true })
    watchlistId: Types.ObjectId
}

export const SharedWatchlistSchemaClass =
    SchemaFactory.createForClass(SharedWatchlist)
SharedWatchlistSchemaClass.index({ workspaceId: 1 })
