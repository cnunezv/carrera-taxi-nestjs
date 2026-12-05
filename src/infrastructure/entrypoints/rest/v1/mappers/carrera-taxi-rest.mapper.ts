import {
  CreateCarreraTaxiCommand,
  UpdateCarreraTaxiCommand,
} from '../../../../../application/dto/command/carrera-taxi.commands';
import { CarreraTaxiResponse } from '../../../../../application/dto/response/carrera-taxi.response';
import { CreateCarreraTaxiRequest, UpdateCarreraTaxiRequest } from '../dto/request/carrera-taxi.requests';
import { CarreraTaxiRestResponse } from '../dto/response/carrera-taxi.rest-response';

export class CarreraTaxiRestMapper {
  static toCreateCommand(request: CreateCarreraTaxiRequest): CreateCarreraTaxiCommand {
    return { ...request };
  }

  static toUpdateCommand(id: string, request: UpdateCarreraTaxiRequest): UpdateCarreraTaxiCommand {
    return { id, ...request };
  }

  static toResponse(carrera: CarreraTaxiResponse): CarreraTaxiRestResponse {
    return {
      ...carrera,
      creadaEn: carrera.creadaEn.toISOString(),
      actualizadaEn: carrera.actualizadaEn.toISOString(),
    };
  }
}
