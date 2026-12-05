import { CarreraTaxiModel } from '../../../models/carrera-taxi.model';

/** Puerto de salida: guardar los cambios de una carrera existente. */
export abstract class UpdateCarreraTaxiPort {
  abstract update(carrera: CarreraTaxiModel): Promise<CarreraTaxiModel>;
}
