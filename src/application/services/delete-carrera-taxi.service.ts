import { CarreraTaxiNotFoundException } from '../../domain/exceptions/not-found.exception';
import { DeleteCarreraTaxiPort, GetCarreraTaxiByIdPort } from '../../domain/ports/out';
import { CarreraTaxiId } from '../../domain/value-objects';
import { DeleteCarreraTaxiCommand } from '../dto/command/carrera-taxi.commands';
import { DeleteCarreraTaxiUseCase } from '../ports/in/delete-carrera-taxi.use-case';

export class DeleteCarreraTaxiService implements DeleteCarreraTaxiUseCase {
  constructor(
    private readonly getCarreraById: GetCarreraTaxiByIdPort,
    private readonly deleteCarrera: DeleteCarreraTaxiPort,
  ) {}

  async execute(command: DeleteCarreraTaxiCommand): Promise<void> {
    const id = new CarreraTaxiId(command.id);
    if (!(await this.getCarreraById.getById(id))) throw new CarreraTaxiNotFoundException(id.value);
    await this.deleteCarrera.delete(id);
  }
}
