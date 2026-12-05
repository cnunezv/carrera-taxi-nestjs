import { roundTo } from '../../common/utils/number.util';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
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
} from '../value-objects';
import { Actor, isAdmin } from './actor.model';

/** Velocidad promedio máxima que se acepta como real dentro de la ciudad. */
export const VELOCIDAD_MAXIMA_KMH = 120;

export interface CarreraTaxiProps {
  id: CarreraTaxiId;
  cliente: PersonaNombre;
  taxi: PlacaTaxi;
  kilometros: Kilometros;
  barrioInicio: Barrio;
  barrioLlegada: Barrio;
  cantidadPasajeros: CantidadPasajeros;
  taxista: PersonaNombre;
  precio: Precio;
  duracionMinutos: DuracionMinutos;
  /** Relación: usuario que registró la carrera. */
  registradaPor: UserId;
  creadaEn: Date;
  actualizadaEn: Date;
}

export type CarreraTaxiData = Omit<CarreraTaxiProps, 'id' | 'registradaPor' | 'creadaEn' | 'actualizadaEn'>;

/**
 * Carrera (servicio) de taxi del ejercicio 19. Es inmutable y no puede existir con datos inválidos:
 * cada dato se valida en su value object y aquí se validan las reglas que cruzan varios datos.
 */
export class CarreraTaxiModel {
  private constructor(private readonly props: CarreraTaxiProps) {
    CarreraTaxiModel.validateVelocidad(props.kilometros, props.duracionMinutos);
    Object.freeze(this);
  }

  static create(data: CarreraTaxiData, registradaPor: UserId, now = new Date()): CarreraTaxiModel {
    return new CarreraTaxiModel({ ...data, id: CarreraTaxiId.generate(), registradaPor, creadaEn: now, actualizadaEn: now });
  }

  static restore(props: CarreraTaxiProps): CarreraTaxiModel {
    return new CarreraTaxiModel({ ...props });
  }

  /** Regla: la velocidad promedio no puede superar 120 km/h; si lo hace, la distancia o la duración están mal. */
  private static validateVelocidad(kilometros: Kilometros, duracion: DuracionMinutos): void {
    const velocidad = (kilometros.value * 60) / duracion.value;
    if (velocidad > VELOCIDAD_MAXIMA_KMH) {
      throw new InvalidValueException(
        'duracionMinutos',
        `La velocidad promedio sería de ${roundTo(velocidad)} km/h y no puede superar ${VELOCIDAD_MAXIMA_KMH} km/h. Revisa los kilómetros o la duración.`,
      );
    }
  }

  get id(): CarreraTaxiId { return this.props.id; }
  get cliente(): PersonaNombre { return this.props.cliente; }
  get taxi(): PlacaTaxi { return this.props.taxi; }
  get kilometros(): Kilometros { return this.props.kilometros; }
  get barrioInicio(): Barrio { return this.props.barrioInicio; }
  get barrioLlegada(): Barrio { return this.props.barrioLlegada; }
  get cantidadPasajeros(): CantidadPasajeros { return this.props.cantidadPasajeros; }
  get taxista(): PersonaNombre { return this.props.taxista; }
  get precio(): Precio { return this.props.precio; }
  get duracionMinutos(): DuracionMinutos { return this.props.duracionMinutos; }
  get registradaPor(): UserId { return this.props.registradaPor; }
  get creadaEn(): Date { return this.props.creadaEn; }
  get actualizadaEn(): Date { return this.props.actualizadaEn; }

  /** Precio cobrado por cada kilómetro, en COP. */
  precioPorKilometro(): number {
    return roundTo(this.props.precio.value / this.props.kilometros.value);
  }

  /** Velocidad promedio de la carrera en km/h. */
  velocidadPromedioKmH(): number {
    return roundTo((this.props.kilometros.value * 60) / this.props.duracionMinutos.value);
  }

  esDentroDelMismoBarrio(): boolean {
    return this.props.barrioInicio.isSameAs(this.props.barrioLlegada);
  }

  /** Regla de permisos del caso: el ADMIN modifica cualquier carrera; los demás, solo las que registraron. */
  puedeSerModificadaPor(actor: Actor): boolean {
    return isAdmin(actor) || this.props.registradaPor.value === actor.id;
  }

  update(changes: Partial<CarreraTaxiData>, now = new Date()): CarreraTaxiModel {
    const defined = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
    return new CarreraTaxiModel({ ...this.props, ...defined, actualizadaEn: now });
  }
}
