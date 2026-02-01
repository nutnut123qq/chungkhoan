import { IsString, IsBoolean, IsNumber, IsArray, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { ApiProperty } from "@nestjs/swagger"

export class ColumnConfigDto {
    @ApiProperty()
    @IsString()
    id: string

    @ApiProperty()
    @IsBoolean()
    visible: boolean

    @ApiProperty()
    @IsNumber()
    order: number
}

export class CreateLayoutDto {
    @ApiProperty()
    @IsString()
    name: string

    @ApiProperty({ type: [ColumnConfigDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ColumnConfigDto)
    columns: ColumnConfigDto[]

    @ApiProperty({ required: false })
    @IsBoolean()
    isDefault?: boolean
}
