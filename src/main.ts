import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());

  const config = new DocumentBuilder()
    .setTitle('Lotto Service API')
    .setDescription('Lotto Service API description')
    .setVersion('1.0')
    .addTag('lotto-service')
    .addGlobalParameters(
      { name: 'x-user-id', in: 'header', schema: { type: 'string' } },
      { name: 'x-payment-id', in: 'header', schema: { type: 'string' } },
      { name: 'x-credit-id', in: 'header', schema: { type: 'string' } },
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const configService = app.get<ConfigService>(ConfigService);

  app.enableCors({
    origin: configService.get<string>('cors.origin'),
    methods: configService.get<string>('cors.methods'),
    preflightContinue: configService.get<boolean>('cors.preflightContinue'),
    optionsSuccessStatus: configService.get<number>(
      'cors.optionsSuccessStatus',
    ),
  });

  await app.listen(app.get(ConfigService).get<string>('port'));
}
bootstrap();
