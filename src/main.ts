import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors(); // Enable CORS globally
  app.setGlobalPrefix('api');

  app.useGlobalPipes(new ValidationPipe());

  // Set up Swagger options
  const config = new DocumentBuilder()
    .setTitle('Invoice-System API')
    .setDescription('API documentation for the Blogging platform')
    .setVersion('1.0')
    .addTag('invoice-system')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
