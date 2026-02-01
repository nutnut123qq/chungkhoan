import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "chart_setups" })
export class ChartSetup extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, required: true })
    tickerSymbol: string

    @Prop({ type: Object, required: false })
    chartConfig?: Record<string, unknown>

    @Prop({ type: Array, default: [] })
    drawings: unknown[]

    @Prop({ type: Array, default: [] })
    indicators: unknown[]
}

export const ChartSetupSchemaClass = SchemaFactory.createForClass(ChartSetup)
ChartSetupSchemaClass.index({ userId: 1, tickerSymbol: 1 }, { unique: true })
