import { IsString, IsBoolean, IsObject, IsArray, IsOptional, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class ModuleConfigDto {
    @ApiProperty()
    @IsString()
    id: string

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    visible?: boolean

    @ApiPropertyOptional()
    @IsOptional()
    @IsObject()
    size?: Record<string, number>

    @ApiPropertyOptional()
    @IsOptional()
    @IsObject()
    position?: Record<string, number>
}

export class CreateLayoutDto {
    @ApiProperty()
    @IsString()
    name: string

    @ApiProperty({ type: [ModuleConfigDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ModuleConfigDto)
    modules: ModuleConfigDto[]
}
