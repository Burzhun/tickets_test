import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter({ logger: true }));

  const port = parseInt(process.env.APP_PORT ?? '3000', 10);
  // '0.0.0.0' is required in Fastify (unlike Express) for container deployments
  await app.listen(port, '0.0.0.0');
}

bootstrap();
