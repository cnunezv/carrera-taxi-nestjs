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
  UserEmail,
  UserName,
  UserPassword,
  UserRoleValue,
  UserStatusValue,
} from './index';

describe('Value objects de la carrera de taxi', () => {
  it('normaliza la placa a mayúsculas y sin guion ni espacios', () => {
    expect(new PlacaTaxi('uak-512').value).toBe('UAK512');
    expect(new PlacaTaxi(' xmb 274 ').value).toBe('XMB274');
  });

  it.each(['AB12', 'ABCD12', '123ABC', ''])('rechaza la placa "%s"', (placa) => {
    expect(() => new PlacaTaxi(placa)).toThrow(InvalidValueException);
  });

  it('acepta de 1 a 4 pasajeros y rechaza el resto', () => {
    expect(new CantidadPasajeros(1).value).toBe(1);
    expect(new CantidadPasajeros(4).value).toBe(4);
    for (const n of [0, 5, 2.5, -1]) expect(() => new CantidadPasajeros(n)).toThrow('La cantidad de pasajeros');
  });

  it('valida los kilómetros: mayores que 0, máximo 1000 y con dos decimales', () => {
    expect(new Kilometros(6.45).value).toBe(6.45);
    for (const km of [0, -3, 1000.01, 1.234, Number.NaN]) expect(() => new Kilometros(km)).toThrow(InvalidValueException);
  });

  it('valida el precio y la duración', () => {
    expect(new Precio(14000).value).toBe(14000);
    expect(() => new Precio(0)).toThrow('mayor que cero');
    expect(() => new Precio(10.555)).toThrow('dos decimales');
    expect(new DuracionMinutos(25).value).toBe(25);
    for (const min of [0, 1441, 10.5]) expect(() => new DuracionMinutos(min)).toThrow(InvalidValueException);
  });

  it('limpia espacios en nombres y barrios y exige mínimo 3 caracteres', () => {
    expect(new PersonaNombre('  Jorge   Luis  ', 'taxista').value).toBe('Jorge Luis');
    expect(() => new PersonaNombre('Jo', 'cliente')).toThrow('El cliente debe tener');
    expect(() => new Barrio('Ma', 'barrioInicio')).toThrow(InvalidValueException);
  });

  it('compara barrios sin importar tildes ni mayúsculas', () => {
    expect(new Barrio('Getsemaní', 'barrioInicio').isSameAs(new Barrio('getsemani', 'barrioLlegada'))).toBe(true);
  });

  it('exige un UUID como id', () => {
    expect(() => new CarreraTaxiId('abc')).toThrow('no es un UUID válido');
    expect(CarreraTaxiId.generate().value).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('dos value objects con el mismo valor son iguales', () => {
    expect(new PlacaTaxi('uak512').equals(new PlacaTaxi('UAK-512'))).toBe(true);
  });
});

describe('Value objects del usuario', () => {
  it('guarda el correo en minúsculas y rechaza formatos inválidos', () => {
    expect(new UserEmail(' Admin@CarreraTaxi.CO ').value).toBe('admin@carrerataxi.co');
    for (const email of ['malo', 'a@b', 'a b@c.co', '']) expect(() => new UserEmail(email)).toThrow(InvalidValueException);
  });

  it('exige contraseñas de 8 a 72 caracteres con letras y números', () => {
    expect(new UserPassword('Clave2026').value).toBe('Clave2026');
    for (const p of ['corta1', 'sololetras', '12345678', 'a1'.repeat(40)]) expect(() => new UserPassword(p)).toThrow(InvalidValueException);
  });

  it('no muestra la contraseña al convertirla en texto', () => {
    expect(String(new UserPassword('Clave2026'))).toBe('********');
  });

  it('valida rol, estado y nombre', () => {
    expect(new UserRoleValue('admin').isAdmin()).toBe(true);
    expect(() => new UserRoleValue('ROOT')).toThrow('El rol debe ser');
    expect(new UserStatusValue('active').isActive()).toBe(true);
    expect(() => new UserStatusValue('BORRADO')).toThrow(InvalidValueException);
    expect(() => new UserName('Al')).toThrow(InvalidValueException);
  });
});
