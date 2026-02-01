import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "shared_layouts" })
export class SharedLayout extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "Workspace", required: true })
    workspaceId: Types.ObjectId

    @Prop({ type: Types.ObjectId, ref: "ViewLayout", required: true })
    layoutId: Types.ObjectId
}

export const SharedLayoutSchemaClass =
    SchemaFactory.createForClass(SharedLayout)
SharedLayoutSchemaClass.index({ workspaceId: 1 })
