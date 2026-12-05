import { CarreraTaxiModel } from '../../../models/carrera-taxi.model';
import { CarreraTaxiId } from '../../../value-objects';

/** Puerto de salida: buscar una carrera por id. Devuelve null si no existe. */
export abstract class GetCarreraTaxiByIdPort {
  abstract getById(id: CarreraTaxiId): Promise<CarreraTaxiModel | null>;
}
