import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "watchlists" })
export class Watchlist extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, required: true })
    name: string

    @Prop({ type: [String], default: [] })
    tickerSymbols: string[]

    @Prop({ type: Number, default: 0 })
    order: number
}

export const WatchlistSchemaClass = SchemaFactory.createForClass(Watchlist)
WatchlistSchemaClass.index({ userId: 1 })
