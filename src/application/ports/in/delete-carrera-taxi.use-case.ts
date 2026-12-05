import { DeleteCarreraTaxiCommand } from '../../dto/command/carrera-taxi.commands';

/** Puerto de entrada: eliminar una carrera. */
export abstract class DeleteCarreraTaxiUseCase {
  abstract execute(command: DeleteCarreraTaxiCommand): Promise<void>;
}
