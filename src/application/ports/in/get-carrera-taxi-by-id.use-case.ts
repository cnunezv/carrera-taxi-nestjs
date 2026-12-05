import { CarreraTaxiResponse } from '../../dto/response/carrera-taxi.response';
import { GetCarreraTaxiByIdQuery } from '../../dto/queries/carrera-taxi.queries';

/** Puerto de entrada: consultar una carrera por id. */
export abstract class GetCarreraTaxiByIdUseCase {
  abstract execute(query: GetCarreraTaxiByIdQuery): Promise<CarreraTaxiResponse>;
}
