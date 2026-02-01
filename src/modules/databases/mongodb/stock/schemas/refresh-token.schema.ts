import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "refresh_tokens" })
export class RefreshToken extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, required: true })
    token: string

    @Prop({ type: Date, required: true })
    expiresAt: Date
}

export const RefreshTokenSchemaClass = SchemaFactory.createForClass(RefreshToken)
RefreshTokenSchemaClass.index({ token: 1 }, { unique: true })
RefreshTokenSchemaClass.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
