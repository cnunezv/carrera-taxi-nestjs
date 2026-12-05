import { ForbiddenOperationException } from '../../domain/exceptions/forbidden-operation.exception';
import { CarreraTaxiNotFoundException } from '../../domain/exceptions/not-found.exception';
import { ActorRequest } from '../dto/request/actor.request';
import { GetCarreraTaxiByIdPort, UpdateCarreraTaxiPort } from '../../domain/ports/out';
import { CarreraTaxiId } from '../../domain/value-objects';
import { UpdateCarreraTaxiCommand } from '../dto/command/carrera-taxi.commands';
import { CarreraTaxiResponse } from '../dto/response/carrera-taxi.response';
import { CarreraTaxiApplicationMapper } from '../mappers/carrera-taxi-application.mapper';
import { UpdateCarreraTaxiUseCase } from '../ports/in/update-carrera-taxi.use-case';

export class UpdateCarreraTaxiService implements UpdateCarreraTaxiUseCase {
  constructor(
    private readonly getCarreraById: GetCarreraTaxiByIdPort,
    private readonly updateCarrera: UpdateCarreraTaxiPort,
  ) {}

  async execute(command: UpdateCarreraTaxiCommand, actor: ActorRequest): Promise<CarreraTaxiResponse> {
    const id = new CarreraTaxiId(command.id);
    const current = await this.getCarreraById.getById(id);
    if (!current) throw new CarreraTaxiNotFoundException(id.value);

    // Regla de permisos del dominio: un MEMBER solo modifica las carreras que él registró.
    if (!current.puedeSerModificadaPor(actor)) {
      throw new ForbiddenOperationException('Solo puedes modificar las carreras que tú registraste.');
    }

    const updated = current.update(CarreraTaxiApplicationMapper.toChanges(command));
    return CarreraTaxiApplicationMapper.toResponse(await this.updateCarrera.update(updated));
  }
}
