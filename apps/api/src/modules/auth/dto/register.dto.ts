import { IsEmail, IsString, MinLength, Matches } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"

export class RegisterDto {
    @ApiProperty({ example: "user@example.com" })
    @IsEmail()
    email: string

    @ApiProperty({ example: "Password123!", minLength: 8 })
    @IsString()
    @MinLength(8, { message: "Password must be at least 8 characters" })
    @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/, {
        message: "Password must contain letters and at least one number",
    })
    password: string

    @ApiProperty({ example: "Password123!" })
    @IsString()
    confirmPassword: string
}
