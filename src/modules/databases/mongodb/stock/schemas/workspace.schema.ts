import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { StockBaseSchema } from "./base.schema"

@Schema({ _id: false })
export class WorkspaceMember {
    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    userId: Types.ObjectId

    @Prop({ type: String, enum: ["owner", "admin", "member"], default: "member" })
    role: string
}

const WorkspaceMemberSchema = SchemaFactory.createForClass(WorkspaceMember)

@Schema({ timestamps: true, collection: "workspaces" })
export class Workspace extends StockBaseSchema {
    @Prop({ type: String, required: true })
    name: string

    @Prop({ type: Types.ObjectId, ref: "InvestorUser", required: true })
    ownerId: Types.ObjectId

    @Prop({ type: [WorkspaceMemberSchema], default: [] })
    members: WorkspaceMember[]
}

export const WorkspaceSchemaClass = SchemaFactory.createForClass(Workspace)
WorkspaceSchemaClass.index({ ownerId: 1 })
WorkspaceSchemaClass.index({ "members.userId": 1 })
