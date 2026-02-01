import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "analysis_reports" })
export class AnalysisReport extends StockBaseSchema {
    @Prop({ type: String, required: true })
    title: string

    @Prop({ type: String, required: true })
    content: string

    @Prop({ type: String, required: true })
    source: string

    @Prop({ type: String, required: true })
    firmName: string

    @Prop({ type: String, required: true })
    tickerSymbol: string

    @Prop({ type: Date, required: true })
    publishedAt: Date
}

export const AnalysisReportSchemaClass = SchemaFactory.createForClass(AnalysisReport)
AnalysisReportSchemaClass.index({ tickerSymbol: 1, publishedAt: -1 })
