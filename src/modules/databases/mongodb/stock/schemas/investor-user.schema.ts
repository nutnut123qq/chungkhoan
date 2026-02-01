import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "investor_users" })
export class InvestorUser extends StockBaseSchema {
    @Prop({ type: String, required: true, unique: true })
    email: string

    @Prop({ type: String, required: true })
    passwordHash: string

    @Prop({ type: Boolean, default: false })
    isVerified: boolean

    @Prop({ type: String, required: false })
    verificationToken?: string

    @Prop({ type: Date, required: false })
    verificationExpires?: Date
}

export const InvestorUserSchemaClass = SchemaFactory.createForClass(InvestorUser)
InvestorUserSchemaClass.index({ email: 1 }, { unique: true })
InvestorUserSchemaClass.index({ verificationToken: 1 })
