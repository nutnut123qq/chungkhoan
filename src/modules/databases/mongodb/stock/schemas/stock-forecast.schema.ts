import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { StockBaseSchema } from "./base.schema"

export type ForecastTrend = "up" | "down" | "sideways"

@Schema({ timestamps: true, collection: "stock_forecasts" })
export class StockForecast extends StockBaseSchema {
    @Prop({ type: String, required: true })
    tickerSymbol: string

    @Prop({ type: String, enum: ["up", "down", "sideways"], required: true })
    trend: ForecastTrend

    @Prop({ type: Number, required: true })
    periodDays: number

    @Prop({ type: String, required: true })
    confidenceLevel: string

    @Prop({ type: [String], default: [] })
    keyDrivers: string[]

    @Prop({ type: Date, required: true })
    generatedAt: Date
}

export const StockForecastSchemaClass = SchemaFactory.createForClass(StockForecast)
StockForecastSchemaClass.index({ tickerSymbol: 1, generatedAt: -1 })
