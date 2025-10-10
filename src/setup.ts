import helmet from 'helmet';

import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SecuritySchemeObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

import { AppModule } from './modules/app/app.module';
import { WinstonLogger } from './core/services/logger.service';
import { HttpExceptionFilter } from './core/filters/exception.filter';

function setupSwagger(app: NestExpressApplication) {
  const securityScheme: SecuritySchemeObject = {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    name: 'Authorization',
    in: 'header',
  };

  const config = new DocumentBuilder()
    .setTitle('HRX')
    .setDescription('HRX Api')
    .setVersion('1.0')
    .addBearerAuth(securityScheme, 'x-api-token')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, documentFactory, {
    customJs: ['https://unpkg.com/swagger-ui-dist/swagger-ui-bundle.js', 'https://unpkg.com/swagger-ui-dist/swagger-ui-standalone-preset.js'],
    customCssUrl: ['https://unpkg.com/swagger-ui-dist/swagger-ui.css'],
  });
}

function setupMiddleware(app: NestExpressApplication) {
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.setGlobalPrefix('/api');

  app.enableCors();
  app.use(helmet());
}

export async function setup() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new WinstonLogger(),
  });

  setupMiddleware(app);
  setupSwagger(app);

  return app;
}
