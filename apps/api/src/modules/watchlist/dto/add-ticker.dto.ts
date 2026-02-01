import { IsString } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"

export class AddTickerDto {
    @ApiProperty({ example: "FPT" })
    @IsString()
    tickerSymbol: string
}
