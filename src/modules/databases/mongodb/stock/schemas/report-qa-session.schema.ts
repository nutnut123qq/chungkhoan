import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ _id: false })
export class QAMessage {
    @Prop({ type: String, required: true })
    role: string

    @Prop({ type: String, required: true })
    content: string
}

const QAMessageSchema = SchemaFactory.createForClass(QAMessage)

@Schema({ timestamps: true, collection: "report_qa_sessions" })
export class ReportQASession extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "AnalysisReport", required: true })
    reportId: Types.ObjectId

    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: [QAMessageSchema], default: [] })
    messages: QAMessage[]
}

export const ReportQASessionSchemaClass = SchemaFactory.createForClass(ReportQASession)
ReportQASessionSchemaClass.index({ reportId: 1, userId: 1 }, { unique: true })
