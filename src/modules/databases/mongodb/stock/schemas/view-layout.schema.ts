import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ _id: false })
export class ModuleConfig {
    @Prop({ type: String, required: true })
    id: string

    @Prop({ type: Boolean, default: true })
    visible: boolean

    @Prop({ type: Object, required: false })
    size?: { width?: number; height?: number }

    @Prop({ type: Object, required: false })
    position?: { x?: number; y?: number }
}

const ModuleConfigSchema = SchemaFactory.createForClass(ModuleConfig)

@Schema({ timestamps: true, collection: "view_layouts" })
export class ViewLayout extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, required: true })
    name: string

    @Prop({ type: [ModuleConfigSchema], default: [] })
    modules: ModuleConfig[]

    @Prop({ type: String, required: false, unique: true, sparse: true })
    shareCode?: string

    @Prop({ type: Boolean, default: false })
    isPublic: boolean
}

export const ViewLayoutSchemaClass = SchemaFactory.createForClass(ViewLayout)
ViewLayoutSchemaClass.index({ userId: 1 })
ViewLayoutSchemaClass.index({ shareCode: 1 })
