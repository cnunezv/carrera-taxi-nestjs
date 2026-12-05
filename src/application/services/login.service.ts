import { InvalidCredentialsException, UserNotActiveException } from '../../domain/exceptions/authentication.exception';
import { InvalidValueException } from '../../domain/exceptions/invalid-value.exception';
import { GetUserByEmailPort, PasswordHasherPort, TokenPort } from '../../domain/ports/out';
import { UserEmail } from '../../domain/value-objects';
import { LoginCommand } from '../dto/command/login.command';
import { LoginResponse } from '../dto/response/user.response';
import { UserApplicationMapper } from '../mappers/user-application.mapper';
import { LoginUseCase } from '../ports/in/login.use-case';

export class LoginService implements LoginUseCase {
  constructor(
    private readonly getUserByEmail: GetUserByEmailPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly tokens: TokenPort,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResponse> {
    let email: UserEmail;
    try {
      email = new UserEmail(command.email);
    } catch (error) {
      if (error instanceof InvalidValueException) throw new InvalidCredentialsException();
      throw error;
    }

    const user = await this.getUserByEmail.getByEmail(email);
    // El mismo mensaje si el correo no existe o la contraseña falla, para no revelar qué cuentas existen.
    if (!user || !(await this.passwordHasher.matches(command.password ?? '', user.passwordHash))) {
      throw new InvalidCredentialsException();
    }
    if (!user.canLogin()) throw new UserNotActiveException();

    const issued = await this.tokens.issue({ sub: user.id.value, email: user.email.value, role: user.rol.value });
    return {
      accessToken: issued.token,
      tokenType: 'Bearer',
      expiresIn: issued.expiresInSeconds,
      usuario: UserApplicationMapper.toResponse(user),
    };
  }
}
