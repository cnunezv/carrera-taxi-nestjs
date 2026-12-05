import { CarreraTaxiId } from '../../../value-objects';

/** Puerto de salida: eliminar una carrera. */
export abstract class DeleteCarreraTaxiPort {
  abstract delete(id: CarreraTaxiId): Promise<void>;
}
