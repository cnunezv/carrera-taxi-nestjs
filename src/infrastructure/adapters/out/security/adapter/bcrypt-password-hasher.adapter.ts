import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PasswordHasherPort } from '../../../../../domain/ports/out';
import { PasswordHash, UserPassword } from '../../../../../domain/value-objects';
import { SECURITY_CONFIG, SecurityConfig } from '../config/security.config';

/** Adaptador de salida: guarda las contraseñas como hash bcrypt (con sal). */
@Injectable()
export class BcryptPasswordHasherAdapter implements PasswordHasherPort {
  constructor(@Inject(SECURITY_CONFIG) private readonly config: SecurityConfig) {}

  async hash(password: UserPassword): Promise<PasswordHash> {
    return new PasswordHash(await bcrypt.hash(password.value, this.config.bcryptRounds));
  }

  async matches(plainPassword: string, hash: PasswordHash): Promise<boolean> {
    return bcrypt.compare(plainPassword, hash.value);
  }
}
