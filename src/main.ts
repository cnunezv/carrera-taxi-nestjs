import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './infrastructure/entrypoints/rest/v1/swagger/swagger.config';
import { configureApp } from './infrastructure/config/app.setup';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  setupSwagger(app);
  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`CarreraTaxi API escuchando en el puerto ${port}. Swagger: /api/docs`);
}

bootstrap();
