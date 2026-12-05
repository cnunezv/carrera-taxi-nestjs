import { UserId } from '../../../value-objects';

/** Puerto de salida: eliminar un usuario. */
export abstract class DeleteUserPort {
  abstract delete(id: UserId): Promise<void>;
}
