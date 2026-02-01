import { IsString, IsBoolean, IsArray, IsOptional, IsObject } from "class-validator"
import { ApiPropertyOptional } from "@nestjs/swagger"

export class UpdateAlertDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    tickerSymbol?: string

    @ApiPropertyOptional()
    @IsOptional()
    @IsObject()
    conditions?: Record<string, unknown>

    @ApiPropertyOptional()
    @IsOptional()
    @IsArray()
    channels?: string[]

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isActive?: boolean
}
