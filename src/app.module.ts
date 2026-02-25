import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LottoModule } from './lotto/lotto.module';
import { APP_FILTER } from '@nestjs/core';
import { AllExceptionsFilter, HttpExceptionFilter } from './common/filters';
import { ConfigModule } from '@nestjs/config';
import configuration from './common/config/configuration';
import { CustomTypeOrmModule } from './global/custom-type-orm/custom-type-orm.module';
import { CustomHttpModule } from './global/custom-http/custom-http.module';
import { RedisModule } from './global/redis/redis.module';
import { RmqModule } from './global/rmq/rmq.module';
import { HealthModule } from './global/health-check/health-check.module';
const exceptionFilters = [
  {
    provide: APP_FILTER,
    useClass: AllExceptionsFilter,
  },
  {
    provide: APP_FILTER,
    useClass: HttpExceptionFilter,
  },
];

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    CustomTypeOrmModule,
    CustomHttpModule,
    RedisModule,
    RmqModule,
    LottoModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService, ...exceptionFilters],
})
export class AppModule {}
