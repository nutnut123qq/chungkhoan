import { Injectable } from "@nestjs/common"
import * as nodemailer from "nodemailer"
import { envConfig } from "@modules/env"

@Injectable()
export class EmailService {
    private transporter: nodemailer.Transporter | null = null

    private getTransporter() {
        if (!this.transporter) {
            const { host, port, user, password } = envConfig().email
            if (user && password) {
                this.transporter = nodemailer.createTransport({
                    host,
                    port,
                    secure: port === 465,
                    auth: { user, pass: password },
                })
            }
        }
        return this.transporter
    }

    async sendVerificationEmail(email: string, token: string) {
        const transporter = this.getTransporter()
        const { from } = envConfig().email
        const baseUrl = process.env.APP_URL || "http://localhost:3000"
        const verificationUrl = `${baseUrl}/verify-email?token=${token}`

        if (!transporter) {
            console.log("[EmailService] No email config - verification link:", verificationUrl)
            return
        }

        await transporter.sendMail({
            from,
            to: email,
            subject: "Verify your Stock Investment account",
            html: `
                <h2>Verify your email</h2>
                <p>Click the link below to activate your account:</p>
                <a href="${verificationUrl}">${verificationUrl}</a>
                <p>This link expires in 24 hours.</p>
            `,
        })
    }
}
