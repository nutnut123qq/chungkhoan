import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

export type AlertType = "price" | "volume" | "sentiment" | "volatility"
export type AlertChannel = "web" | "slack" | "telegram"

@Schema({ timestamps: true, collection: "alerts" })
export class Alert extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, enum: ["price", "volume", "sentiment", "volatility"], required: true })
    type: AlertType

    @Prop({ type: String, required: true })
    tickerSymbol: string

    @Prop({ type: Object, required: true })
    conditions: Record<string, unknown>

    @Prop({ type: [String], enum: ["web", "slack", "telegram"], default: ["web"] })
    channels: AlertChannel[]

    @Prop({ type: Boolean, default: true })
    isActive: boolean
}

export const AlertSchemaClass = SchemaFactory.createForClass(Alert)
AlertSchemaClass.index({ userId: 1 })
