import { PasswordHash, UserPassword } from '../../../value-objects';

/** Puerto de salida: convertir una contraseña en hash y compararla con un hash guardado. */
export abstract class PasswordHasherPort {
  abstract hash(password: UserPassword): Promise<PasswordHash>;
  abstract matches(plainPassword: string, hash: PasswordHash): Promise<boolean>;
}
