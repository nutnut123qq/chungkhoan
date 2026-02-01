import { IsString } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"

export class CreateWorkspaceDto {
    @ApiProperty()
    @IsString()
    name: string
}
