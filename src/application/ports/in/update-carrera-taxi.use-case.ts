import { ActorRequest } from '../../dto/request/actor.request';
import { CarreraTaxiResponse } from '../../dto/response/carrera-taxi.response';
import { UpdateCarreraTaxiCommand } from '../../dto/command/carrera-taxi.commands';

/** Puerto de entrada: actualizar una carrera. */
export abstract class UpdateCarreraTaxiUseCase {
  abstract execute(command: UpdateCarreraTaxiCommand, actor: ActorRequest): Promise<CarreraTaxiResponse>;
}
