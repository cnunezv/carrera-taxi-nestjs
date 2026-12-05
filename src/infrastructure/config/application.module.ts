import { Module, Provider } from '@nestjs/common';
import {
  AuthenticateTokenUseCase,
  CreateCarreraTaxiUseCase,
  CreateUserUseCase,
  DeleteCarreraTaxiUseCase,
  DeleteUserUseCase,
  EnsureAdminUseCase,
  GetAllCarrerasTaxiUseCase,
  GetAllUsersUseCase,
  GetCarreraTaxiByIdUseCase,
  GetUserByIdUseCase,
  LoginUseCase,
  UpdateCarreraTaxiUseCase,
  UpdateUserUseCase,
} from '../../application/ports/in';
import {
  AuthenticateTokenService,
  CreateCarreraTaxiService,
  CreateUserService,
  DeleteCarreraTaxiService,
  DeleteUserService,
  EnsureAdminService,
  GetAllCarrerasTaxiService,
  GetAllUsersService,
  GetCarreraTaxiByIdService,
  GetUserByIdService,
  LoginService,
  UpdateCarreraTaxiService,
  UpdateUserService,
} from '../../application/services';
import {
  CountCarrerasTaxiByUserPort,
  DeleteCarreraTaxiPort,
  DeleteUserPort,
  GetAllCarrerasTaxiPort,
  GetAllUsersPort,
  GetCarreraTaxiByIdPort,
  GetUserByEmailPort,
  GetUserByIdPort,
  PasswordHasherPort,
  SaveCarreraTaxiPort,
  SaveUserPort,
  TokenPort,
  UpdateCarreraTaxiPort,
  UpdateUserPort,
} from '../../domain/ports/out';
import { PersistenceModule } from './persistence.module';
import { SecurityModule } from './security.module';

type Ctor = abstract new (...args: never[]) => unknown;
type ServiceCtor = new (...args: never[]) => unknown;

/** Registra un caso de uso: el puerto de entrada se resuelve con su servicio y sus puertos de salida. */
const useCase = (port: Ctor, service: ServiceCtor, deps: Ctor[]): Provider => ({
  provide: port,
  useFactory: (...args: never[]) => new service(...args),
  inject: deps,
});

/**
 * Los servicios de aplicación no usan decoradores de Nest: son clases simples.
 * Aquí se arma cada uno con los puertos que necesita (inyección de dependencias).
 */
const USE_CASES: Provider[] = [
  useCase(CreateUserUseCase, CreateUserService, [GetUserByEmailPort, SaveUserPort, PasswordHasherPort]),
  useCase(GetUserByIdUseCase, GetUserByIdService, [GetUserByIdPort]),
  useCase(GetAllUsersUseCase, GetAllUsersService, [GetAllUsersPort]),
  useCase(UpdateUserUseCase, UpdateUserService, [GetUserByIdPort, GetUserByEmailPort, UpdateUserPort, PasswordHasherPort]),
  useCase(DeleteUserUseCase, DeleteUserService, [GetUserByIdPort, CountCarrerasTaxiByUserPort, DeleteUserPort]),
  useCase(LoginUseCase, LoginService, [GetUserByEmailPort, PasswordHasherPort, TokenPort]),
  useCase(AuthenticateTokenUseCase, AuthenticateTokenService, [TokenPort, GetUserByIdPort]),
  useCase(EnsureAdminUseCase, EnsureAdminService, [GetUserByEmailPort, SaveUserPort, PasswordHasherPort]),
  useCase(CreateCarreraTaxiUseCase, CreateCarreraTaxiService, [SaveCarreraTaxiPort]),
  useCase(GetCarreraTaxiByIdUseCase, GetCarreraTaxiByIdService, [GetCarreraTaxiByIdPort]),
  useCase(GetAllCarrerasTaxiUseCase, GetAllCarrerasTaxiService, [GetAllCarrerasTaxiPort]),
  useCase(UpdateCarreraTaxiUseCase, UpdateCarreraTaxiService, [GetCarreraTaxiByIdPort, UpdateCarreraTaxiPort]),
  useCase(DeleteCarreraTaxiUseCase, DeleteCarreraTaxiService, [GetCarreraTaxiByIdPort, DeleteCarreraTaxiPort]),
];

@Module({
  imports: [PersistenceModule, SecurityModule],
  providers: USE_CASES,
  exports: [...USE_CASES.map((p) => (p as { provide: Ctor }).provide), PersistenceModule],
})
export class ApplicationModule {}
