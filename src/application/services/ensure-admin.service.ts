import { UserRole } from '../../domain/constants/user-role.constants';
import { UserStatus } from '../../domain/constants/user-status.constants';
import { UserModel } from '../../domain/models/user.model';
import { GetUserByEmailPort, PasswordHasherPort, SaveUserPort } from '../../domain/ports/out';
import { UserEmail, UserName, UserPassword, UserRoleValue, UserStatusValue } from '../../domain/value-objects';
import { EnsureAdminCommand } from '../dto/command/user.commands';
import { EnsureAdminUseCase } from '../ports/in/ensure-admin.use-case';

/** Crea el administrador de prueba al arrancar, con los datos de las variables de entorno. */
export class EnsureAdminService implements EnsureAdminUseCase {
  constructor(
    private readonly getUserByEmail: GetUserByEmailPort,
    private readonly saveUser: SaveUserPort,
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(command: EnsureAdminCommand): Promise<'created' | 'exists'> {
    const email = new UserEmail(command.email);
    if (await this.getUserByEmail.getByEmail(email)) return 'exists';

    await this.saveUser.save(
      UserModel.create({
        nombre: new UserName(command.nombre),
        email,
        passwordHash: await this.passwordHasher.hash(new UserPassword(command.password)),
        rol: new UserRoleValue(UserRole.ADMIN),
        estado: new UserStatusValue(UserStatus.ACTIVE),
      }),
    );
    return 'created';
  }
}
