import { CarreraTaxiModel } from '../../../models/carrera-taxi.model';

/** Puerto de salida: guardar una carrera nueva. */
export abstract class SaveCarreraTaxiPort {
  abstract save(carrera: CarreraTaxiModel): Promise<CarreraTaxiModel>;
}
