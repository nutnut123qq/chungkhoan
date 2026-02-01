import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { StockBaseSchema } from "./base.schema"

export type EventType = "earnings" | "dividend" | "shareholder_meeting"

@Schema({ timestamps: true, collection: "corporate_events" })
export class CorporateEvent extends StockBaseSchema {
    @Prop({ type: String, required: true })
    tickerSymbol: string

    @Prop({ type: String, enum: ["earnings", "dividend", "shareholder_meeting"], required: true })
    eventType: EventType

    @Prop({ type: Date, required: true })
    date: Date

    @Prop({ type: String, required: false })
    description?: string

    @Prop({ type: String, required: false })
    impactAssessment?: string
}

export const CorporateEventSchemaClass = SchemaFactory.createForClass(CorporateEvent)
CorporateEventSchemaClass.index({ tickerSymbol: 1, date: 1 })
