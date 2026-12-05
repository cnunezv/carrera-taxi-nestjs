import { CarreraTaxiModel } from '../../src/domain/models/carrera-taxi.model';
import { UserModel } from '../../src/domain/models/user.model';
import {
  CountCarrerasTaxiByUserPort,
  DeleteCarreraTaxiPort,
  DeleteUserPort,
  GetAllCarrerasTaxiPort,
  GetAllUsersPort,
  GetCarreraTaxiByIdPort,
  GetUserByEmailPort,
  GetUserByIdPort,
  IssuedToken,
  PasswordHasherPort,
  SaveCarreraTaxiPort,
  SaveUserPort,
  TokenPayload,
  TokenPort,
  UpdateCarreraTaxiPort,
  UpdateUserPort,
} from '../../src/domain/ports/out';
import { CarreraTaxiId, PasswordHash, UserEmail, UserId, UserPassword } from '../../src/domain/value-objects';

/**
 * Adaptadores en memoria para las pruebas. Implementan los mismos puertos que los adaptadores MySQL:
 * así se prueba el dominio y los casos de uso sin base de datos (la ventaja de la arquitectura hexagonal).
 */
export class InMemoryUserAdapter
  implements SaveUserPort, UpdateUserPort, GetUserByIdPort, GetUserByEmailPort, GetAllUsersPort, DeleteUserPort
{
  readonly users = new Map<string, UserModel>();

  async save(user: UserModel) { this.users.set(user.id.value, user); return user; }
  async update(user: UserModel) { this.users.set(user.id.value, user); return user; }
  async getById(id: UserId) { return this.users.get(id.value) ?? null; }
  async getByEmail(email: UserEmail) { return [...this.users.values()].find((u) => u.email.equals(email)) ?? null; }
  async getAll() { return [...this.users.values()]; }
  async delete(id: UserId) { this.users.delete(id.value); }
}

export class InMemoryCarreraTaxiAdapter
  implements SaveCarreraTaxiPort, UpdateCarreraTaxiPort, GetCarreraTaxiByIdPort, GetAllCarrerasTaxiPort, DeleteCarreraTaxiPort, CountCarrerasTaxiByUserPort
{
  readonly carreras = new Map<string, CarreraTaxiModel>();

  async save(c: CarreraTaxiModel) { this.carreras.set(c.id.value, c); return c; }
  async update(c: CarreraTaxiModel) { this.carreras.set(c.id.value, c); return c; }
  async getById(id: CarreraTaxiId) { return this.carreras.get(id.value) ?? null; }
  async getAll() { return [...this.carreras.values()].reverse(); }
  async delete(id: CarreraTaxiId) { this.carreras.delete(id.value); }
  async countByUser(userId: UserId) { return [...this.carreras.values()].filter((c) => c.registradaPor.equals(userId)).length; }
}

/** Hasher falso y rápido: no usa bcrypt, pero nunca guarda la contraseña tal cual. */
export class FakePasswordHasher implements PasswordHasherPort {
  async hash(password: UserPassword) { return new PasswordHash(`fake-hash::${Buffer.from(password.value).toString('base64')}`); }
  async matches(plain: string, hash: PasswordHash) { return hash.value === `fake-hash::${Buffer.from(plain).toString('base64')}`; }
}

/** Emisor de tokens falso: el token es el payload en base64. */
export class FakeTokenAdapter implements TokenPort {
  async issue(payload: TokenPayload): Promise<IssuedToken> {
    return { token: Buffer.from(JSON.stringify(payload)).toString('base64'), expiresInSeconds: 3600 };
  }
  async verify(token: string): Promise<TokenPayload | null> {
    try { return JSON.parse(Buffer.from(token, 'base64').toString()) as TokenPayload; } catch { return null; }
  }
}
