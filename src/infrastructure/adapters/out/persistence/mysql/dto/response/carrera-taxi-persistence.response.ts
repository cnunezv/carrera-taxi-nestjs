import { RowDataPacket } from 'mysql2/promise';

/** Fila que se lee de la tabla carreras_taxi. */
export interface CarreraTaxiPersistenceResponse extends RowDataPacket {
  id: string;
  cliente: string;
  taxi: string;
  kilometros: number | string;
  barrio_inicio: string;
  barrio_llegada: string;
  cantidad_pasajeros: number;
  taxista: string;
  precio: number | string;
  duracion_minutos: number;
  registrada_por: string;
  creada_en: Date;
  actualizada_en: Date;
}
