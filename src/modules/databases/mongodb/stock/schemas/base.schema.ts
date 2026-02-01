import { Prop } from "@nestjs/mongoose"
import { Document } from "mongoose"

export abstract class StockBaseSchema extends Document {
    @Prop({ default: () => new Date() })
    createdAt: Date

    @Prop({ default: () => new Date() })
    updatedAt: Date
}
