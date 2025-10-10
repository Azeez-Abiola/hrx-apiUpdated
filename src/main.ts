import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './modules/app/app.module';
import { WinstonLogger } from './core/services/logger.service';

import helmet from 'helmet';

function configure(app: NestExpressApplication) {
  const config = new DocumentBuilder().setTitle('HRX').setDescription('HRX Api').setVersion('1.0').build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, documentFactory);

  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.setGlobalPrefix('/api');

  app.enableCors();
  app.use(helmet());
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new WinstonLogger(),
  });

  configure(app);

  await app.listen(process.env.PORT ?? 3085);
}

bootstrap().catch(console.log);
