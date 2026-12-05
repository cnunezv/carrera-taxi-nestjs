import { Inject, Injectable } from '@nestjs/common';
import { Pool, ResultSetHeader } from 'mysql2/promise';
import { UserAlreadyExistsException } from '../../../../../../domain/exceptions/user-already-exists.exception';
import { UserModel } from '../../../../../../domain/models/user.model';
import {
  DeleteUserPort,
  GetAllUsersPort,
  GetUserByEmailPort,
  GetUserByIdPort,
  SaveUserPort,
  UpdateUserPort,
} from '../../../../../../domain/ports/out';
import { UserEmail, UserId } from '../../../../../../domain/value-objects';
import { MYSQL_POOL } from '../config/mysql.config';
import { PersistenceException } from '../config/persistence.exception';
import { UserPersistenceResponse } from '../dto/response/user-persistence.response';
import { UserPersistenceMapper } from '../mapper/user-persistence.mapper';

const COLUMNS = 'id, nombre, email, password_hash, rol, estado, creado_en, actualizado_en';

/** Adaptador de salida: implementa los puertos de usuarios sobre MySQL con sentencias preparadas. */
@Injectable()
export class UserMySqlAdapter
  implements SaveUserPort, UpdateUserPort, GetUserByIdPort, GetUserByEmailPort, GetAllUsersPort, DeleteUserPort
{
  constructor(@Inject(MYSQL_POOL) private readonly pool: Pool) {}

  async save(user: UserModel): Promise<UserModel> {
    const r = UserPersistenceMapper.toRequest(user);
    try {
      await this.pool.execute(
        `INSERT INTO usuarios (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [r.id, r.nombre, r.email, r.password_hash, r.rol, r.estado, r.creado_en, r.actualizado_en],
      );
    } catch (error) {
      if (isDuplicateKey(error)) throw new UserAlreadyExistsException(r.email);
      throw new PersistenceException('guardar usuario', error);
    }
    return user;
  }

  async update(user: UserModel): Promise<UserModel> {
    const r = UserPersistenceMapper.toRequest(user);
    try {
      await this.pool.execute(
        `UPDATE usuarios SET nombre = ?, email = ?, password_hash = ?, rol = ?, estado = ?, actualizado_en = ? WHERE id = ?`,
        [r.nombre, r.email, r.password_hash, r.rol, r.estado, r.actualizado_en, r.id],
      );
    } catch (error) {
      if (isDuplicateKey(error)) throw new UserAlreadyExistsException(r.email);
      throw new PersistenceException('actualizar usuario', error);
    }
    return user;
  }

  async getById(id: UserId): Promise<UserModel | null> {
    return this.findOne('WHERE id = ?', id.value, 'buscar usuario por id');
  }

  async getByEmail(email: UserEmail): Promise<UserModel | null> {
    return this.findOne('WHERE email = ?', email.value, 'buscar usuario por correo');
  }

  async getAll(): Promise<UserModel[]> {
    try {
      const [rows] = await this.pool.query<UserPersistenceResponse[]>(
        `SELECT ${COLUMNS} FROM usuarios ORDER BY creado_en ASC`,
      );
      return rows.map(UserPersistenceMapper.toModel);
    } catch (error) {
      throw new PersistenceException('listar usuarios', error);
    }
  }

  async delete(id: UserId): Promise<void> {
    try {
      await this.pool.execute<ResultSetHeader>('DELETE FROM usuarios WHERE id = ?', [id.value]);
    } catch (error) {
      throw new PersistenceException('eliminar usuario', error);
    }
  }

  private async findOne(where: string, value: string, operation: string): Promise<UserModel | null> {
    try {
      const [rows] = await this.pool.execute<UserPersistenceResponse[]>(
        `SELECT ${COLUMNS} FROM usuarios ${where} LIMIT 1`,
        [value],
      );
      return rows.length ? UserPersistenceMapper.toModel(rows[0]) : null;
    } catch (error) {
      throw new PersistenceException(operation, error);
    }
  }
}

const isDuplicateKey = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { code?: string }).code === 'ER_DUP_ENTRY';
