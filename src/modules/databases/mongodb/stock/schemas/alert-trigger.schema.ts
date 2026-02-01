import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "alert_triggers" })
export class AlertTrigger extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "Alert", required: true })
    alertId: Types.ObjectId

    @Prop({ type: Date, required: true })
    triggeredAt: Date

    @Prop({ type: Object, required: false })
    value?: unknown

    @Prop({ type: String, required: false })
    message?: string
}

export const AlertTriggerSchemaClass = SchemaFactory.createForClass(AlertTrigger)
AlertTriggerSchemaClass.index({ alertId: 1 })
