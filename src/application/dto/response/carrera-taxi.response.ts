/** Carrera tal como sale de los casos de uso, con los valores que calcula el dominio. */
export interface CarreraTaxiResponse {
  readonly id: string;
  readonly cliente: string;
  readonly taxi: string;
  readonly kilometros: number;
  readonly barrioInicio: string;
  readonly barrioLlegada: string;
  readonly cantidadPasajeros: number;
  readonly taxista: string;
  readonly precio: number;
  readonly duracionMinutos: number;
  readonly precioPorKilometro: number;
  readonly velocidadPromedioKmH: number;
  readonly mismoBarrio: boolean;
  readonly registradaPor: string;
  readonly creadaEn: Date;
  readonly actualizadaEn: Date;
}
