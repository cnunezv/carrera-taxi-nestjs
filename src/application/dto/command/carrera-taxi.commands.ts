export interface CreateCarreraTaxiCommand {
  readonly cliente: string;
  readonly taxi: string;
  readonly kilometros: number;
  readonly barrioInicio: string;
  readonly barrioLlegada: string;
  readonly cantidadPasajeros: number;
  readonly taxista: string;
  readonly precio: number;
  readonly duracionMinutos: number;
}

/** Actualización parcial: solo cambian los datos que vengan definidos. */
export interface UpdateCarreraTaxiCommand extends Partial<CreateCarreraTaxiCommand> {
  readonly id: string;
}

export interface DeleteCarreraTaxiCommand {
  readonly id: string;
}
