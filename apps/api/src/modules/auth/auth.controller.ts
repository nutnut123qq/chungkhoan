import { Controller, Post, Get, Body, Query, UseGuards } from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { AuthService } from "./auth.service"
import { RegisterDto, LoginDto, RefreshDto } from "./dto"
import { JwtAuthGuard } from "./strategies/jwt-auth.guard"
import { CurrentUser } from "./decorators/current-user.decorator"
import { Public } from "./decorators/public.decorator"

@ApiTags("Auth")
@Controller("v1/auth")
export class AuthController {
    constructor(private authService: AuthService) {}

    @Public()
    @Post("register")
    @ApiOperation({ summary: "Register new account" })
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto)
    }

    @Public()
    @Post("login")
    @ApiOperation({ summary: "Login" })
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto)
    }

    @Public()
    @Get("verify-email")
    @ApiOperation({ summary: "Verify email with token" })
    async verifyEmail(@Query("token") token: string) {
        return this.authService.verifyEmail(token)
    }

    @Public()
    @Post("refresh")
    @ApiOperation({ summary: "Refresh access token" })
    async refresh(@Body() dto: RefreshDto) {
        return this.authService.refresh(dto.refreshToken)
    }

    @Post("logout")
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: "Logout" })
    async logout(@Body("refreshToken") refreshToken?: string) {
        return this.authService.logout(refreshToken)
    }

    @Get("me")
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: "Get current user" })
    async me(@CurrentUser("userId") userId: string) {
        return this.authService.getMe(userId)
    }
}
