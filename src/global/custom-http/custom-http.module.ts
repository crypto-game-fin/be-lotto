import { HttpModule } from '@nestjs/axios';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CustomHttpService } from './custom-http.service';

@Global()
@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        timeout: configService.get<number>('httpTimeout'),
        maxRedirects: configService.get<number>('httpMaxRedirects'),
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [CustomHttpService],
  exports: [HttpModule, CustomHttpService],
})
export class CustomHttpModule {}
