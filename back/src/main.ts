import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NextFunction, Request, Response } from 'express';
import { AuthController, AuthService, SessionGuard } from './auth/auth';
import { Database } from './database/database';
import { UsersController, UsersService } from './users/users';
import { ProjectsController, TasksController, WorkspaceController } from './workspace/controllers';
import { ProjectsService } from './workspace/projects';
import { TasksService } from './workspace/tasks';

@Module({
  controllers: [AuthController, UsersController, ProjectsController, TasksController, WorkspaceController],
  providers: [Database, AuthService, SessionGuard, UsersService, ProjectsService, TasksService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  app.use((request: Request, response: Response, next: NextFunction) => {
    response.setHeader('Cache-Control', 'no-store');
    const origin = request.get('origin');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && origin) {
      const allowedOrigin = process.env.APP_ORIGIN || `${request.protocol}://${request.get('host')}`;
      if (origin !== allowedOrigin) {
        response.status(403).json({ statusCode: 403, message: 'El origen de la solicitud no está permitido.' });
        return;
      }
    }
    next();
  });
  await app.get(Database).query('SELECT 1 FROM app_migrations LIMIT 1');
  await app.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1');
}

bootstrap().catch((error: Error) => {
  console.error(`No se pudo iniciar la API. ${error.message}`);
  process.exit(1);
});
