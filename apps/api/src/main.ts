import { NestFactory } from "@nestjs/core"
import { ValidationPipe } from "@nestjs/common"
import { AppModule } from "./app.module"
import { swaggerBuilder } from "@modules/docs"
import compression from "compression"

async function bootstrap() {
    const app = await NestFactory.create(AppModule)
    app.enableCors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000" })
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    )
    swaggerBuilder({
        app,
        title: "Stock Investment AI Assistant API",
        description:
            "Multi-Agent AI Assistant for Stock Investment - APIs for Investors.",
        version: "1.0.0",
        basePath: "/api",
        swaggerEndpoint: "/swagger",
        scalarDocsEndpoint: "/scalar",
        enableAuthentication: true,
        authenticationType: "bearer",
        authenticationName: "Authorization",
        enableVersioning: true,
    })
    app.use(compression())
    await app.listen(process.env.port ?? 5000)
    console.log(`API server is running on: ${await app.getUrl()}`)
}
bootstrap()
