import {
  FakePasswordHasher,
  FakeTokenAdapter,
  InMemoryCarreraTaxiAdapter,
  InMemoryUserAdapter,
} from '../../../test/support/in-memory.adapters';
import { UserRole } from '../../domain/constants/user-role.constants';
import {
  InvalidCredentialsException,
  InvalidTokenException,
  UserNotActiveException,
} from '../../domain/exceptions/authentication.exception';
import { BusinessRuleException } from '../../domain/exceptions/business-rule.exception';
import { ForbiddenOperationException } from '../../domain/exceptions/forbidden-operation.exception';
import { InvalidValueException } from '../../domain/exceptions/invalid-value.exception';
import { UserNotFoundException } from '../../domain/exceptions/not-found.exception';
import { UserAlreadyExistsException } from '../../domain/exceptions/user-already-exists.exception';
import { Actor } from '../../domain/models/actor.model';
import { CarreraTaxiApplicationMapper } from '../mappers/carrera-taxi-application.mapper';
import { CarreraTaxiModel } from '../../domain/models/carrera-taxi.model';
import { UserId } from '../../domain/value-objects';
import { AuthenticateTokenService } from './authenticate-token.service';
import { CreateUserService } from './create-user.service';
import { DeleteUserService } from './delete-user.service';
import { EnsureAdminService } from './ensure-admin.service';
import { GetAllUsersService } from './get-all-users.service';
import { GetUserByIdService } from './get-user-by-id.service';
import { LoginService } from './login.service';
import { UpdateUserService } from './update-user.service';

describe('Casos de uso de usuarios y autenticación', () => {
  let users: InMemoryUserAdapter;
  let carreras: InMemoryCarreraTaxiAdapter;
  const hasher = new FakePasswordHasher();
  const tokens = new FakeTokenAdapter();
  let createUser: CreateUserService;
  let admin: Actor;

  beforeEach(async () => {
    users = new InMemoryUserAdapter();
    carreras = new InMemoryCarreraTaxiAdapter();
    createUser = new CreateUserService(users, users, hasher);
    const created = await createUser.execute({ nombre: 'Admin', email: 'admin@test.co', password: 'Admin2026', rol: 'ADMIN' });
    admin = { id: created.id, role: UserRole.ADMIN };
  });

  const member = async (email = 'maria@test.co', estado?: string) => {
    const created = await createUser.execute({ nombre: 'María Pérez', email, password: 'Maria2026', rol: 'MEMBER', estado });
    return { id: created.id, role: UserRole.MEMBER } as Actor;
  };

  describe('CreateUserService', () => {
    it('guarda la contraseña como hash y no la devuelve', async () => {
      const response = await createUser.execute({ nombre: 'Ana Ruiz', email: 'ANA@test.co', password: 'Ana12345', rol: 'REVIEWER' });
      expect(response).not.toHaveProperty('password');
      expect(response).not.toHaveProperty('passwordHash');
      expect(response.email).toBe('ana@test.co');
      expect(response.estado).toBe('ACTIVE');
      const stored = await users.getById(new UserId(response.id));
      expect(stored?.passwordHash.value).not.toContain('Ana12345');
    });

    it('no permite correos repetidos', async () => {
      await expect(createUser.execute({ nombre: 'Otro', email: 'admin@test.co', password: 'Otro2026', rol: 'MEMBER' }))
        .rejects.toBeInstanceOf(UserAlreadyExistsException);
    });

    it('aplica la política de contraseña del dominio', async () => {
      await expect(createUser.execute({ nombre: 'Débil', email: 'debil@test.co', password: 'abc', rol: 'MEMBER' }))
        .rejects.toBeInstanceOf(InvalidValueException);
    });
  });

  describe('GetUserByIdService y GetAllUsersService', () => {
    it('el ADMIN consulta a cualquiera; los demás solo a sí mismos', async () => {
      const maria = await member();
      const service = new GetUserByIdService(users);
      expect((await service.execute({ id: maria.id }, admin)).nombre).toBe('María Pérez');
      expect((await service.execute({ id: maria.id }, maria)).id).toBe(maria.id);
      await expect(service.execute({ id: admin.id }, maria)).rejects.toBeInstanceOf(ForbiddenOperationException);
      await expect(service.execute({ id: UserId.generate().value }, admin)).rejects.toBeInstanceOf(UserNotFoundException);
    });

    it('lista todos los usuarios', async () => {
      await member();
      expect(await new GetAllUsersService(users).execute()).toHaveLength(2);
    });
  });

  describe('UpdateUserService', () => {
    const service = () => new UpdateUserService(users, users, users, hasher);

    it('un MEMBER edita sus datos pero no su rol ni a otros', async () => {
      const maria = await member();
      expect((await service().execute({ id: maria.id, nombre: 'María Fernanda' }, maria)).nombre).toBe('María Fernanda');
      await expect(service().execute({ id: maria.id, rol: 'ADMIN' }, maria)).rejects.toBeInstanceOf(ForbiddenOperationException);
      await expect(service().execute({ id: admin.id, nombre: 'Hackeado' }, maria)).rejects.toBeInstanceOf(ForbiddenOperationException);
    });

    it('el ADMIN cambia rol y estado de otros, pero no se quita su propio rol', async () => {
      const maria = await member();
      const updated = await service().execute({ id: maria.id, rol: 'REVIEWER', estado: 'INACTIVE' }, admin);
      expect([updated.rol, updated.estado]).toEqual(['REVIEWER', 'INACTIVE']);
      await expect(service().execute({ id: admin.id, rol: 'MEMBER' }, admin)).rejects.toBeInstanceOf(ForbiddenOperationException);
    });

    it('no deja usar el correo de otro usuario', async () => {
      const maria = await member();
      await expect(service().execute({ id: maria.id, email: 'admin@test.co' }, maria)).rejects.toBeInstanceOf(UserAlreadyExistsException);
    });
  });

  describe('DeleteUserService', () => {
    const service = () => new DeleteUserService(users, carreras, users);

    it('elimina un usuario sin carreras', async () => {
      const maria = await member();
      await service().execute({ id: maria.id }, admin);
      expect(await users.getById(new UserId(maria.id))).toBeNull();
    });

    it('no elimina a quien tiene carreras registradas (relación usuario → carreras)', async () => {
      const maria = await member();
      await carreras.save(
        CarreraTaxiModel.create(
          CarreraTaxiApplicationMapper.toData({
            cliente: 'Pedro Pérez', taxi: 'XMB274', kilometros: 7.5, barrioInicio: 'El Recreo', barrioLlegada: 'Manga',
            cantidadPasajeros: 2, taxista: 'Juan Gómez', precio: 15000, duracionMinutos: 30,
          }),
          new UserId(maria.id),
        ),
      );
      await expect(service().execute({ id: maria.id }, admin)).rejects.toBeInstanceOf(BusinessRuleException);
    });

    it('nadie se elimina a sí mismo', async () => {
      await expect(service().execute({ id: admin.id }, admin)).rejects.toBeInstanceOf(ForbiddenOperationException);
    });
  });

  describe('LoginService y AuthenticateTokenService', () => {
    const login = () => new LoginService(users, hasher, tokens);

    it('entrega un token Bearer con credenciales válidas', async () => {
      const response = await login().execute({ email: 'ADMIN@test.co', password: 'Admin2026' });
      expect(response.tokenType).toBe('Bearer');
      expect(response.usuario.rol).toBe('ADMIN');
      const actor = await new AuthenticateTokenService(tokens, users).execute({ token: response.accessToken });
      expect(actor).toEqual(admin);
    });

    it('responde igual si el correo no existe o la contraseña falla', async () => {
      await expect(login().execute({ email: 'admin@test.co', password: 'Otra2026' })).rejects.toBeInstanceOf(InvalidCredentialsException);
      await expect(login().execute({ email: 'nadie@test.co', password: 'Admin2026' })).rejects.toBeInstanceOf(InvalidCredentialsException);
      await expect(login().execute({ email: 'no-es-correo', password: 'x' })).rejects.toBeInstanceOf(InvalidCredentialsException);
    });

    it('no deja entrar a cuentas pendientes', async () => {
      await member('pendiente@test.co', 'PENDING');
      await expect(login().execute({ email: 'pendiente@test.co', password: 'Maria2026' })).rejects.toBeInstanceOf(UserNotActiveException);
    });

    it('rechaza el token si el usuario fue eliminado o desactivado', async () => {
      const maria = await member();
      const { accessToken } = await login().execute({ email: 'maria@test.co', password: 'Maria2026' });
      const auth = new AuthenticateTokenService(tokens, users);
      await new UpdateUserService(users, users, users, hasher).execute({ id: maria.id, estado: 'INACTIVE' }, admin);
      await expect(auth.execute({ token: accessToken })).rejects.toBeInstanceOf(InvalidTokenException);
      await expect(auth.execute({ token: 'basura' })).rejects.toBeInstanceOf(InvalidTokenException);
    });
  });

  describe('EnsureAdminService', () => {
    it('crea el administrador una sola vez', async () => {
      const service = new EnsureAdminService(users, users, hasher);
      expect(await service.execute({ nombre: 'Admin Prueba', email: 'prueba@test.co', password: 'Prueba2026' })).toBe('created');
      expect(await service.execute({ nombre: 'Admin Prueba', email: 'prueba@test.co', password: 'Prueba2026' })).toBe('exists');
    });
  });
});
