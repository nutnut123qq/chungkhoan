import { IsString, IsOptional, IsNumber } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"

export class CreateWatchlistDto {
    @ApiProperty({ example: "My Watchlist" })
    @IsString()
    name: string

    @ApiProperty({ example: 0, required: false })
    @IsOptional()
    @IsNumber()
    order?: number
}
