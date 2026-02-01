import { Injectable, UnauthorizedException } from "@nestjs/common"
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, Strategy } from "passport-jwt"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { envConfig } from "@modules/env"
import { InvestorUser } from "@modules/databases/mongodb/stock"

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, "jwt") {
    constructor(
        @InjectModel(InvestorUser.name, "stock")
        private investorUserModel: Model<InvestorUser>,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: envConfig().jwt.secret,
        })
    }

    async validate(payload: { sub: string }) {
        const user = await this.investorUserModel.findById(payload.sub)
        if (!user) throw new UnauthorizedException("User not found")
        return { userId: user.id, email: user.email }
    }
}
