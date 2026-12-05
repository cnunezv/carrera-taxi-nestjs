import { LoginResponse } from '../../dto/response/user.response';
import { LoginCommand } from '../../dto/command/login.command';

/** Puerto de entrada: iniciar sesión y recibir un JWT. */
export abstract class LoginUseCase {
  abstract execute(command: LoginCommand): Promise<LoginResponse>;
}
