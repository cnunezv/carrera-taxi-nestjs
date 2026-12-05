import { UserModel } from '../../domain/models/user.model';
import { UserResponse } from '../dto/response/user.response';

export class UserApplicationMapper {
  static toResponse(user: UserModel): UserResponse {
    return {
      id: user.id.value,
      nombre: user.nombre.value,
      email: user.email.value,
      rol: user.rol.value,
      estado: user.estado.value,
      creadoEn: user.creadoEn,
      actualizadoEn: user.actualizadoEn,
    };
  }
}
