import { UserRole } from '../constants/user-role.constants';
import { UserStatus } from '../constants/user-status.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import {
  Barrio,
  CantidadPasajeros,
  DuracionMinutos,
  Kilometros,
  PasswordHash,
  PersonaNombre,
  PlacaTaxi,
  Precio,
  UserEmail,
  UserId,
  UserName,
  UserRoleValue,
  UserStatusValue,
} from '../value-objects';
import { CarreraTaxiData, CarreraTaxiModel } from './carrera-taxi.model';
import { UserModel } from './user.model';

const datos = (km = 7.5, minutos = 30, inicio = 'El Recreo', llegada = 'Getsemaní'): CarreraTaxiData => ({
  cliente: new PersonaNombre('Pedro Pérez Julio', 'cliente'),
  taxi: new PlacaTaxi('xmb-274'),
  kilometros: new Kilometros(km),
  barrioInicio: new Barrio(inicio, 'barrioInicio'),
  barrioLlegada: new Barrio(llegada, 'barrioLlegada'),
  cantidadPasajeros: new CantidadPasajeros(2),
  taxista: new PersonaNombre('Juan Carlos Gómez', 'taxista'),
  precio: new Precio(15000),
  duracionMinutos: new DuracionMinutos(minutos),
});

describe('CarreraTaxiModel', () => {
  const autor = UserId.generate();

  it('calcula precio por kilómetro y velocidad promedio', () => {
    const carrera = CarreraTaxiModel.create(datos(), autor);
    expect(carrera.precioPorKilometro()).toBe(2000);
    expect(carrera.velocidadPromedioKmH()).toBe(15);
    expect(carrera.esDentroDelMismoBarrio()).toBe(false);
    expect(carrera.registradaPor.equals(autor)).toBe(true);
  });

  it('detecta cuando empieza y termina en el mismo barrio', () => {
    expect(CarreraTaxiModel.create(datos(2, 10, 'Manga', 'manga'), autor).esDentroDelMismoBarrio()).toBe(true);
  });

  it('rechaza una carrera con velocidad promedio mayor a 120 km/h', () => {
    expect(() => CarreraTaxiModel.create(datos(50, 10), autor)).toThrow(InvalidValueException);
    expect(() => CarreraTaxiModel.create(datos(50, 10), autor)).toThrow('no puede superar 120 km/h');
  });

  it('es inmutable: update devuelve una carrera nueva y valida otra vez', () => {
    const original = CarreraTaxiModel.create(datos(), autor);
    const cambiada = original.update({ precio: new Precio(18000) });
    expect(original.precio.value).toBe(15000);
    expect(cambiada.precio.value).toBe(18000);
    expect(cambiada.id.equals(original.id)).toBe(true);
    expect(() => original.update({ duracionMinutos: new DuracionMinutos(1) })).toThrow(InvalidValueException);
  });

  it('solo el ADMIN o quien la registró puede modificarla', () => {
    const carrera = CarreraTaxiModel.create(datos(), autor);
    expect(carrera.puedeSerModificadaPor({ id: autor.value, role: UserRole.MEMBER })).toBe(true);
    expect(carrera.puedeSerModificadaPor({ id: UserId.generate().value, role: UserRole.MEMBER })).toBe(false);
    expect(carrera.puedeSerModificadaPor({ id: UserId.generate().value, role: UserRole.ADMIN })).toBe(true);
  });
});

describe('UserModel', () => {
  const crear = (estado: UserStatus) =>
    UserModel.create({
      nombre: new UserName('María Pérez'),
      email: new UserEmail('maria@carrerataxi.co'),
      passwordHash: new PasswordHash('x'.repeat(60)),
      rol: new UserRoleValue(UserRole.MEMBER),
      estado: new UserStatusValue(estado),
    });

  it('solo las cuentas activas pueden iniciar sesión', () => {
    expect(crear(UserStatus.ACTIVE).canLogin()).toBe(true);
    expect(crear(UserStatus.PENDING).canLogin()).toBe(false);
    expect(crear(UserStatus.INACTIVE).canLogin()).toBe(false);
  });

  it('update solo cambia los datos enviados', () => {
    const user = crear(UserStatus.ACTIVE);
    const updated = user.update({ nombre: new UserName('María Fernanda') });
    expect(updated.nombre.value).toBe('María Fernanda');
    expect(updated.email.equals(user.email)).toBe(true);
    expect(user.nombre.value).toBe('María Pérez');
  });
});
