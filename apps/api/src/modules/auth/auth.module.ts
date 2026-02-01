import { Module } from "@nestjs/common"
import { JwtModule } from "@nestjs/jwt"
import { PassportModule } from "@nestjs/passport"
import { MongooseModule } from "@nestjs/mongoose"
import { ConfigModule } from "@nestjs/config"
import { envConfig } from "@modules/env"
import { InvestorUser, InvestorUserSchemaClass, RefreshToken, RefreshTokenSchemaClass } from "@modules/databases/mongodb/stock"
import { AuthController } from "./auth.controller"
import { AuthService } from "./auth.service"
import { JwtStrategy } from "./strategies/jwt.strategy"
import { EmailService } from "./services/email.service"
import { STOCK_CONNECTION_NAME } from "@modules/databases/mongodb/stock"

@Module({
    imports: [
        ConfigModule,
        PassportModule.register({ defaultStrategy: "jwt" }),
        JwtModule.register({
            secret: envConfig().jwt.secret,
            signOptions: { expiresIn: envConfig().jwt.accessExpiresIn / 1000 },
        }),
        MongooseModule.forFeature(
            [
                { name: InvestorUser.name, schema: InvestorUserSchemaClass },
                { name: RefreshToken.name, schema: RefreshTokenSchemaClass },
            ],
            STOCK_CONNECTION_NAME,
        ),
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy, EmailService],
    exports: [AuthService],
})
export class AuthModule {}
