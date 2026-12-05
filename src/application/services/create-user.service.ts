import { UserStatus } from '../../domain/constants/user-status.constants';
import { UserAlreadyExistsException } from '../../domain/exceptions/user-already-exists.exception';
import { UserModel } from '../../domain/models/user.model';
import { GetUserByEmailPort, PasswordHasherPort, SaveUserPort } from '../../domain/ports/out';
import { UserEmail, UserName, UserPassword, UserRoleValue, UserStatusValue } from '../../domain/value-objects';
import { CreateUserCommand } from '../dto/command/user.commands';
import { UserResponse } from '../dto/response/user.response';
import { UserApplicationMapper } from '../mappers/user-application.mapper';
import { CreateUserUseCase } from '../ports/in/create-user.use-case';

export class CreateUserService implements CreateUserUseCase {
  constructor(
    private readonly getUserByEmail: GetUserByEmailPort,
    private readonly saveUser: SaveUserPort,
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(command: CreateUserCommand): Promise<UserResponse> {
    const email = new UserEmail(command.email);
    if (await this.getUserByEmail.getByEmail(email)) throw new UserAlreadyExistsException(email.value);

    const user = UserModel.create({
      nombre: new UserName(command.nombre),
      email,
      passwordHash: await this.passwordHasher.hash(new UserPassword(command.password)),
      rol: new UserRoleValue(command.rol),
      estado: new UserStatusValue(command.estado ?? UserStatus.ACTIVE),
    });

    return UserApplicationMapper.toResponse(await this.saveUser.save(user));
  }
}
