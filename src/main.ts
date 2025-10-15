import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // Global prefix
  const apiPrefix = configService.get('API_PREFIX', 'api');
  const apiVersion = configService.get('API_VERSION', 'v1');
  app.setGlobalPrefix(`${apiPrefix}/${apiVersion}`);

  // Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS
  app.enableCors();

  // Swagger Documentation
  if (configService.get('SWAGGER_ENABLED', 'true') === 'true') {
    const config = new DocumentBuilder()
      .setTitle(configService.get('SWAGGER_TITLE', 'Bantrab Rules Engine API'))
      .setDescription(
        configService.get('SWAGGER_DESCRIPTION', 'API para el Motor de Reglas/Acciones Dinámico')
      )
      .setVersion(configService.get('SWAGGER_VERSION', '1.0'))
      .addTag('Rules Engine', 'Endpoints para evaluación de reglas')
      .addTag('Systems Admin', 'Endpoints para administración de sistemas (CRUD)')
      .addTag('Actions Admin', 'Endpoints para administración de acciones (CRUD)')
      .addTag('Messages Admin', 'Endpoints para administración de mensajes (CRUD)')
      .addTag('Rules Admin', 'Endpoints para administración de reglas (CRUD)')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document);

    logger.log(`Swagger documentation available at /${apiPrefix}/docs`);
  }

  const port = configService.get('PORT', 3000);
  await app.listen(port);

  logger.log(`Application is running on: http://localhost:${port}/${apiPrefix}/${apiVersion}`);
  logger.log(`Swagger docs available at: http://localhost:${port}/${apiPrefix}/docs`);
}

bootstrap();
