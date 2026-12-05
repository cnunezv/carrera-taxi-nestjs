import { GetAllCarrerasTaxiPort } from '../../domain/ports/out';
import { CarreraTaxiResponse } from '../dto/response/carrera-taxi.response';
import { CarreraTaxiApplicationMapper } from '../mappers/carrera-taxi-application.mapper';
import { GetAllCarrerasTaxiUseCase } from '../ports/in/get-all-carreras-taxi.use-case';

export class GetAllCarrerasTaxiService implements GetAllCarrerasTaxiUseCase {
  constructor(private readonly getAllCarreras: GetAllCarrerasTaxiPort) {}

  async execute(): Promise<CarreraTaxiResponse[]> {
    const carreras = await this.getAllCarreras.getAll();
    return carreras.map(CarreraTaxiApplicationMapper.toResponse);
  }
}
