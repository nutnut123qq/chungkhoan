import { IsString, IsArray, IsOptional, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { ApiPropertyOptional } from "@nestjs/swagger"
import { ModuleConfigDto } from "./create-layout.dto"

export class UpdateLayoutDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string

    @ApiPropertyOptional({ type: [ModuleConfigDto] })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ModuleConfigDto)
    modules?: ModuleConfigDto[]
}
