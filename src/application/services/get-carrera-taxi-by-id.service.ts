import { CarreraTaxiNotFoundException } from '../../domain/exceptions/not-found.exception';
import { GetCarreraTaxiByIdPort } from '../../domain/ports/out';
import { CarreraTaxiId } from '../../domain/value-objects';
import { GetCarreraTaxiByIdQuery } from '../dto/queries/carrera-taxi.queries';
import { CarreraTaxiResponse } from '../dto/response/carrera-taxi.response';
import { CarreraTaxiApplicationMapper } from '../mappers/carrera-taxi-application.mapper';
import { GetCarreraTaxiByIdUseCase } from '../ports/in/get-carrera-taxi-by-id.use-case';

export class GetCarreraTaxiByIdService implements GetCarreraTaxiByIdUseCase {
  constructor(private readonly getCarreraById: GetCarreraTaxiByIdPort) {}

  async execute(query: GetCarreraTaxiByIdQuery): Promise<CarreraTaxiResponse> {
    const id = new CarreraTaxiId(query.id);
    const carrera = await this.getCarreraById.getById(id);
    if (!carrera) throw new CarreraTaxiNotFoundException(id.value);
    return CarreraTaxiApplicationMapper.toResponse(carrera);
  }
}
