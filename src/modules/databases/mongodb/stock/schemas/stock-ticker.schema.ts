import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { StockBaseSchema } from "./base.schema"

export type ExchangeType = "HOSE" | "HNX" | "UPCOM"
export type IndexType = "VN30" | "VN100" | "HNX30" | null

@Schema({ timestamps: true, collection: "stock_tickers" })
export class StockTicker extends StockBaseSchema {
    @Prop({ type: String, required: true, unique: true })
    symbol: string

    @Prop({ type: String, required: true })
    name: string

    @Prop({ type: String, enum: ["HOSE", "HNX", "UPCOM"], required: true })
    exchange: ExchangeType

    @Prop({ type: String, enum: ["VN30", "VN100", "HNX30"], required: false })
    index?: IndexType

    @Prop({ type: String, required: false })
    industry?: string
}

export const StockTickerSchemaClass = SchemaFactory.createForClass(StockTicker)
StockTickerSchemaClass.index({ symbol: 1 }, { unique: true })
StockTickerSchemaClass.index({ exchange: 1, index: 1, industry: 1 })
