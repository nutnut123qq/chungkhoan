import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ _id: false })
export class ColumnConfig {
    @Prop({ type: String, required: true })
    id: string

    @Prop({ type: Boolean, default: true })
    visible: boolean

    @Prop({ type: Number, required: true })
    order: number
}

const ColumnConfigSchema = SchemaFactory.createForClass(ColumnConfig)

@Schema({ timestamps: true, collection: "trading_board_layouts" })
export class TradingBoardLayout extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, required: true })
    name: string

    @Prop({ type: [ColumnConfigSchema], default: [] })
    columns: ColumnConfig[]

    @Prop({ type: Boolean, default: false })
    isDefault: boolean
}

export const TradingBoardLayoutSchemaClass =
    SchemaFactory.createForClass(TradingBoardLayout)
TradingBoardLayoutSchemaClass.index({ userId: 1 })
