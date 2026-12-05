import { CarreraTaxiResponse } from '../../dto/response/carrera-taxi.response';

/** Puerto de entrada: listar las carreras. */
export abstract class GetAllCarrerasTaxiUseCase {
  abstract execute(): Promise<CarreraTaxiResponse[]>;
}
