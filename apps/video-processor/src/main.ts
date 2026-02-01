import {
    NestFactory 
} from "@nestjs/core"
import {
    VideoProcessorModule 
} from "./app.module"

async function bootstrap() {
    const app = await NestFactory.create(VideoProcessorModule)
    await app.listen(process.env.port ?? 5000)
    console.log(`Video processor server is running on: ${await app.getUrl()}`)
}
bootstrap()
