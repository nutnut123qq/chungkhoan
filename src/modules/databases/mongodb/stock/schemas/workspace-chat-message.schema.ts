import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ timestamps: true, collection: "workspace_chat_messages" })
export class WorkspaceChatMessage extends StockBaseSchema {
    @Prop({ type: Types.ObjectId, ref: "Workspace", required: true })
    workspaceId: Types.ObjectId

    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, required: true })
    content: string
}

export const WorkspaceChatMessageSchemaClass =
    SchemaFactory.createForClass(WorkspaceChatMessage)
WorkspaceChatMessageSchemaClass.index({ workspaceId: 1, createdAt: -1 })
