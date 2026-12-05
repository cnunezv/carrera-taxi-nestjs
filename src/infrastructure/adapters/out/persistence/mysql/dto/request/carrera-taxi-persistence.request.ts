/** Fila que se escribe en la tabla carreras_taxi. */
export interface CarreraTaxiPersistenceRequest {
  id: string;
  cliente: string;
  taxi: string;
  kilometros: number;
  barrio_inicio: string;
  barrio_llegada: string;
  cantidad_pasajeros: number;
  taxista: string;
  precio: number;
  duracion_minutos: number;
  registrada_por: string;
  creada_en: Date;
  actualizada_en: Date;
}
