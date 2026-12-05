import { Actor } from '../../../domain/models/actor.model';
import { CarreraTaxiResponse } from '../../dto/response/carrera-taxi.response';
import { CreateCarreraTaxiCommand } from '../../dto/command/carrera-taxi.commands';

/** Puerto de entrada: registrar una carrera de taxi. */
export abstract class CreateCarreraTaxiUseCase {
  abstract execute(command: CreateCarreraTaxiCommand, actor: Actor): Promise<CarreraTaxiResponse>;
}
