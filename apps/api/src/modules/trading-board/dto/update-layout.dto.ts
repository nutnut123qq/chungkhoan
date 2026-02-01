import { IsString, IsBoolean, IsNumber, IsArray, IsOptional, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { ApiPropertyOptional } from "@nestjs/swagger"
import { ColumnConfigDto } from "./create-layout.dto"

export class UpdateLayoutDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string

    @ApiPropertyOptional({ type: [ColumnConfigDto] })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ColumnConfigDto)
    columns?: { id: string; visible: boolean; order: number }[]

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isDefault?: boolean
}
