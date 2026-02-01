import { IsString } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"

export class CreateAlertNlpDto {
    @ApiProperty({ example: "Alert me when FPT drops 5% this week" })
    @IsString()
    message: string
}
