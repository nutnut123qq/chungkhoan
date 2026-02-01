import { Module } from '@nestjs/common'
import { EnvModule } from '@modules/env'

@Module({
  imports: [
    EnvModule.forRoot(),
  ],
})
export class VideoProcessorModule { }
