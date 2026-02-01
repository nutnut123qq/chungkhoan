import { IsString } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"

export class ForecastChatDto {
    @ApiProperty({ example: "What's the forecast for FPT this week?" })
    @IsString()
    message: string
}
