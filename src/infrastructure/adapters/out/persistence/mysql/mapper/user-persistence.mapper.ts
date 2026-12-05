import { UserModel } from '../../../../../../domain/models/user.model';
import {
  PasswordHash,
  UserEmail,
  UserId,
  UserName,
  UserRoleValue,
  UserStatusValue,
} from '../../../../../../domain/value-objects';
import { UserPersistenceRequest } from '../dto/request/user-persistence.request';
import { UserPersistenceResponse } from '../dto/response/user-persistence.response';

export class UserPersistenceMapper {
  static toRequest(user: UserModel): UserPersistenceRequest {
    return {
      id: user.id.value,
      nombre: user.nombre.value,
      email: user.email.value,
      password_hash: user.passwordHash.value,
      rol: user.rol.value,
      estado: user.estado.value,
      creado_en: user.creadoEn,
      actualizado_en: user.actualizadoEn,
    };
  }

  static toModel(row: UserPersistenceResponse): UserModel {
    return UserModel.restore({
      id: new UserId(row.id),
      nombre: new UserName(row.nombre),
      email: new UserEmail(row.email),
      passwordHash: new PasswordHash(row.password_hash),
      rol: new UserRoleValue(row.rol),
      estado: new UserStatusValue(row.estado),
      creadoEn: new Date(row.creado_en),
      actualizadoEn: new Date(row.actualizado_en),
    });
  }
}
