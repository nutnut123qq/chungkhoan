import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { StockBaseSchema } from "./base.schema"

export type ReportType = "balance_sheet" | "income" | "cash_flow"

@Schema({ timestamps: true, collection: "financial_reports" })
export class FinancialReport extends StockBaseSchema {
    @Prop({ type: String, required: true })
    tickerSymbol: string

    @Prop({ type: String, enum: ["balance_sheet", "income", "cash_flow"], required: true })
    reportType: ReportType

    @Prop({ type: String, required: true })
    period: string

    @Prop({ type: Object, required: true })
    data: Record<string, unknown>

    @Prop({ type: String, required: false })
    sourceUrl?: string
}

export const FinancialReportSchemaClass = SchemaFactory.createForClass(FinancialReport)
FinancialReportSchemaClass.index({ tickerSymbol: 1, reportType: 1, period: 1 })
