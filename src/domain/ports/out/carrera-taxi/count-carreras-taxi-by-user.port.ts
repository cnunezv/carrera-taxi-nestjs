import { UserId } from '../../../value-objects';

/** Puerto de salida: contar las carreras que registró un usuario (relación usuario → carreras). */
export abstract class CountCarrerasTaxiByUserPort {
  abstract countByUser(userId: UserId): Promise<number>;
}
