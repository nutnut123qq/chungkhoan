import { IsObject, IsArray, IsOptional } from "class-validator"
import { ApiPropertyOptional } from "@nestjs/swagger"

export class SaveSetupDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsObject()
    chartConfig?: Record<string, unknown>

    @ApiPropertyOptional()
    @IsOptional()
    @IsArray()
    drawings?: unknown[]

    @ApiPropertyOptional()
    @IsOptional()
    @IsArray()
    indicators?: unknown[]
}
