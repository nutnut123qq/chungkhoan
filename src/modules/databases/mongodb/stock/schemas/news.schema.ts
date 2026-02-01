import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { StockBaseSchema } from "./base.schema"

export type ImpactAssessment = "positive" | "negative" | "neutral"

@Schema({ timestamps: true, collection: "news" })
export class News extends StockBaseSchema {
    @Prop({ type: String, required: true })
    title: string

    @Prop({ type: String, required: true })
    content: string

    @Prop({ type: String, required: true })
    source: string

    @Prop({ type: String, required: false })
    url?: string

    @Prop({ type: Date, required: true })
    publishedAt: Date

    @Prop({ type: [String], default: [] })
    tickerSymbols: string[]

    @Prop({ type: String, required: false })
    summary?: string

    @Prop({ type: String, enum: ["positive", "negative", "neutral"], required: false })
    impactAssessment?: ImpactAssessment
}

export const NewsSchemaClass = SchemaFactory.createForClass(News)
NewsSchemaClass.index({ publishedAt: -1 })
NewsSchemaClass.index({ tickerSymbols: 1 })
