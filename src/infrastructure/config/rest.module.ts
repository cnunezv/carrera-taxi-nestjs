import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AuthController } from '../entrypoints/rest/v1/controllers/auth.controller';
import { CarrerasTaxiController } from '../entrypoints/rest/v1/controllers/carreras-taxi.controller';
import { HealthController, RootController } from '../entrypoints/rest/v1/controllers/health.controller';
import { UsersController } from '../entrypoints/rest/v1/controllers/users.controller';
import { RestExceptionFilter } from '../entrypoints/rest/v1/filters/rest-exception.filter';
import { JwtAuthGuard } from '../entrypoints/rest/v1/security/jwt-auth.guard';
import { RolesGuard } from '../entrypoints/rest/v1/security/roles.guard';
import { ApplicationModule } from './application.module';

@Module({
  imports: [ApplicationModule],
  controllers: [RootController, HealthController, AuthController, UsersController, CarrerasTaxiController],
  providers: [
    // El orden importa: primero se valida el JWT y después el rol.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_FILTER, useClass: RestExceptionFilter },
  ],
})
export class RestModule {}
