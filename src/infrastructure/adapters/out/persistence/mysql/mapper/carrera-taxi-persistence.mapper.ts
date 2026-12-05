import { CarreraTaxiModel } from '../../../../../../domain/models/carrera-taxi.model';
import {
  Barrio,
  CantidadPasajeros,
  CarreraTaxiId,
  DuracionMinutos,
  Kilometros,
  PersonaNombre,
  PlacaTaxi,
  Precio,
  UserId,
} from '../../../../../../domain/value-objects';
import { CarreraTaxiPersistenceRequest } from '../dto/request/carrera-taxi-persistence.request';
import { CarreraTaxiPersistenceResponse } from '../dto/response/carrera-taxi-persistence.response';

export class CarreraTaxiPersistenceMapper {
  static toRequest(carrera: CarreraTaxiModel): CarreraTaxiPersistenceRequest {
    return {
      id: carrera.id.value,
      cliente: carrera.cliente.value,
      taxi: carrera.taxi.value,
      kilometros: carrera.kilometros.value,
      barrio_inicio: carrera.barrioInicio.value,
      barrio_llegada: carrera.barrioLlegada.value,
      cantidad_pasajeros: carrera.cantidadPasajeros.value,
      taxista: carrera.taxista.value,
      precio: carrera.precio.value,
      duracion_minutos: carrera.duracionMinutos.value,
      registrada_por: carrera.registradaPor.value,
      creada_en: carrera.creadaEn,
      actualizada_en: carrera.actualizadaEn,
    };
  }

  static toModel(row: CarreraTaxiPersistenceResponse): CarreraTaxiModel {
    return CarreraTaxiModel.restore({
      id: new CarreraTaxiId(row.id),
      cliente: new PersonaNombre(row.cliente, 'cliente'),
      taxi: new PlacaTaxi(row.taxi),
      kilometros: new Kilometros(Number(row.kilometros)),
      barrioInicio: new Barrio(row.barrio_inicio, 'barrioInicio'),
      barrioLlegada: new Barrio(row.barrio_llegada, 'barrioLlegada'),
      cantidadPasajeros: new CantidadPasajeros(Number(row.cantidad_pasajeros)),
      taxista: new PersonaNombre(row.taxista, 'taxista'),
      precio: new Precio(Number(row.precio)),
      duracionMinutos: new DuracionMinutos(Number(row.duracion_minutos)),
      registradaPor: new UserId(row.registrada_por),
      creadaEn: new Date(row.creada_en),
      actualizadaEn: new Date(row.actualizada_en),
    });
  }
}
