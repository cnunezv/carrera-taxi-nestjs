import { CarreraTaxiModel } from '../../../models/carrera-taxi.model';

/** Puerto de salida: listar las carreras, de la más reciente a la más antigua. */
export abstract class GetAllCarrerasTaxiPort {
  abstract getAll(): Promise<CarreraTaxiModel[]>;
}
