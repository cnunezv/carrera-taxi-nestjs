import { ActorRequest } from '../dto/request/actor.request';
import { CarreraTaxiModel } from '../../domain/models/carrera-taxi.model';
import { SaveCarreraTaxiPort } from '../../domain/ports/out';
import { UserId } from '../../domain/value-objects';
import { CreateCarreraTaxiCommand } from '../dto/command/carrera-taxi.commands';
import { CarreraTaxiResponse } from '../dto/response/carrera-taxi.response';
import { CarreraTaxiApplicationMapper } from '../mappers/carrera-taxi-application.mapper';
import { CreateCarreraTaxiUseCase } from '../ports/in/create-carrera-taxi.use-case';

export class CreateCarreraTaxiService implements CreateCarreraTaxiUseCase {
  constructor(private readonly saveCarrera: SaveCarreraTaxiPort) {}

  async execute(command: CreateCarreraTaxiCommand, actor: ActorRequest): Promise<CarreraTaxiResponse> {
    // Al construir el modelo se validan todas las reglas del dominio.
    const carrera = CarreraTaxiModel.create(CarreraTaxiApplicationMapper.toData(command), new UserId(actor.id));
    const saved = await this.saveCarrera.save(carrera);
    return CarreraTaxiApplicationMapper.toResponse(saved);
  }
}
