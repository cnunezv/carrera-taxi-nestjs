import { CarreraTaxiData, CarreraTaxiModel } from '../../domain/models/carrera-taxi.model';
import {
  Barrio,
  CantidadPasajeros,
  DuracionMinutos,
  Kilometros,
  PersonaNombre,
  PlacaTaxi,
  Precio,
} from '../../domain/value-objects';
import { CreateCarreraTaxiCommand, UpdateCarreraTaxiCommand } from '../dto/command/carrera-taxi.commands';
import { CarreraTaxiResponse } from '../dto/response/carrera-taxi.response';

/** Convierte comandos en value objects (aquí se disparan las validaciones) y modelos en respuestas. */
export class CarreraTaxiApplicationMapper {
  static toData(command: CreateCarreraTaxiCommand): CarreraTaxiData {
    return {
      cliente: new PersonaNombre(command.cliente, 'cliente'),
      taxi: new PlacaTaxi(command.taxi),
      kilometros: new Kilometros(command.kilometros),
      barrioInicio: new Barrio(command.barrioInicio, 'barrioInicio'),
      barrioLlegada: new Barrio(command.barrioLlegada, 'barrioLlegada'),
      cantidadPasajeros: new CantidadPasajeros(command.cantidadPasajeros),
      taxista: new PersonaNombre(command.taxista, 'taxista'),
      precio: new Precio(command.precio),
      duracionMinutos: new DuracionMinutos(command.duracionMinutos),
    };
  }

  static toChanges(command: UpdateCarreraTaxiCommand): Partial<CarreraTaxiData> {
    const c = command;
    return {
      cliente: c.cliente !== undefined ? new PersonaNombre(c.cliente, 'cliente') : undefined,
      taxi: c.taxi !== undefined ? new PlacaTaxi(c.taxi) : undefined,
      kilometros: c.kilometros !== undefined ? new Kilometros(c.kilometros) : undefined,
      barrioInicio: c.barrioInicio !== undefined ? new Barrio(c.barrioInicio, 'barrioInicio') : undefined,
      barrioLlegada: c.barrioLlegada !== undefined ? new Barrio(c.barrioLlegada, 'barrioLlegada') : undefined,
      cantidadPasajeros: c.cantidadPasajeros !== undefined ? new CantidadPasajeros(c.cantidadPasajeros) : undefined,
      taxista: c.taxista !== undefined ? new PersonaNombre(c.taxista, 'taxista') : undefined,
      precio: c.precio !== undefined ? new Precio(c.precio) : undefined,
      duracionMinutos: c.duracionMinutos !== undefined ? new DuracionMinutos(c.duracionMinutos) : undefined,
    };
  }

  static toResponse(carrera: CarreraTaxiModel): CarreraTaxiResponse {
    return {
      id: carrera.id.value,
      cliente: carrera.cliente.value,
      taxi: carrera.taxi.value,
      kilometros: carrera.kilometros.value,
      barrioInicio: carrera.barrioInicio.value,
      barrioLlegada: carrera.barrioLlegada.value,
      cantidadPasajeros: carrera.cantidadPasajeros.value,
      taxista: carrera.taxista.value,
      precio: carrera.precio.value,
      duracionMinutos: carrera.duracionMinutos.value,
      precioPorKilometro: carrera.precioPorKilometro(),
      velocidadPromedioKmH: carrera.velocidadPromedioKmH(),
      mismoBarrio: carrera.esDentroDelMismoBarrio(),
      registradaPor: carrera.registradaPor.value,
      creadaEn: carrera.creadaEn,
      actualizadaEn: carrera.actualizadaEn,
    };
  }
}
