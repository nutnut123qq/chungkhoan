import { IsString, IsOptional, IsNumber } from "class-validator"
import { ApiPropertyOptional } from "@nestjs/swagger"

export class UpdateWatchlistDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    order?: number
}
