import {
    Injectable,
    ConflictException,
    UnauthorizedException,
    BadRequestException,
} from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import * as bcrypt from "bcrypt"
import { v4 as uuidv4 } from "uuid"
import { envConfig } from "@modules/env"
import { InvestorUser, RefreshToken } from "@modules/databases/mongodb/stock"
import { RegisterDto, LoginDto } from "./dto"
import { EmailService } from "./services/email.service"

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(InvestorUser.name, "stock")
        private investorUserModel: Model<InvestorUser>,
        @InjectModel(RefreshToken.name, "stock")
        private refreshTokenModel: Model<RefreshToken>,
        private jwtService: JwtService,
        private emailService: EmailService,
    ) {}

    async register(dto: RegisterDto) {
        if (dto.password !== dto.confirmPassword) {
            throw new BadRequestException("Passwords do not match")
        }

        const existing = await this.investorUserModel.findOne({ email: dto.email })
        if (existing) throw new ConflictException("Email already registered")

        const passwordHash = await bcrypt.hash(dto.password, 10)
        const verificationToken = uuidv4()
        const verificationExpires = new Date()
        verificationExpires.setHours(verificationExpires.getHours() + 24)

        const user = await this.investorUserModel.create({
            email: dto.email,
            passwordHash,
            isVerified: false,
            verificationToken,
            verificationExpires,
        })

        await this.emailService.sendVerificationEmail(dto.email, verificationToken)

        return {
            message: "Registration successful. Please check your email to verify your account.",
            email: user.email,
        }
    }

    async verifyEmail(token: string) {
        const user = await this.investorUserModel.findOne({
            verificationToken: token,
            verificationExpires: { $gt: new Date() },
        })
        if (!user) throw new BadRequestException("Invalid or expired verification token")

        user.isVerified = true
        user.verificationToken = undefined
        user.verificationExpires = undefined
        await user.save()

        return { message: "Email verified successfully" }
    }

    async login(dto: LoginDto) {
        const user = await this.investorUserModel.findOne({ email: dto.email })
        if (!user) throw new UnauthorizedException("Invalid email or password")

        if (!user.isVerified) {
            throw new UnauthorizedException("Please verify your email first")
        }

        const valid = await bcrypt.compare(dto.password, user.passwordHash)
        if (!valid) throw new UnauthorizedException("Invalid email or password")

        return this.generateTokens(user.id)
    }

    async refresh(refreshToken: string) {
        const tokenDoc = await this.refreshTokenModel.findOne({
            token: refreshToken,
            expiresAt: { $gt: new Date() },
        })
        if (!tokenDoc) throw new UnauthorizedException("Invalid or expired refresh token")

        const user = await this.investorUserModel.findById(tokenDoc.userId)
        if (!user) throw new UnauthorizedException("User not found")

        await this.refreshTokenModel.deleteOne({ _id: tokenDoc.id })

        return this.generateTokens(user.id)
    }

    async logout(refreshToken?: string) {
        if (refreshToken) {
            await this.refreshTokenModel.deleteOne({ token: refreshToken })
        }
        return { message: "Logged out successfully" }
    }

    async getMe(userId: string) {
        const user = await this.investorUserModel.findById(userId)
        if (!user) throw new UnauthorizedException("User not found")
        return {
            id: user.id,
            email: user.email,
            isVerified: user.isVerified,
        }
    }

    private async generateTokens(userId: string) {
        const { accessExpiresIn, refreshExpiresIn } = envConfig().jwt
        const accessToken = this.jwtService.sign(
            { sub: userId },
            { expiresIn: accessExpiresIn / 1000 },
        )
        const refreshToken = uuidv4()
        const expiresAt = new Date(Date.now() + refreshExpiresIn)

        await this.refreshTokenModel.create({
            userId,
            token: refreshToken,
            expiresAt,
        })

        return {
            accessToken,
            refreshToken,
            expiresIn: accessExpiresIn / 1000,
        }
    }
}
