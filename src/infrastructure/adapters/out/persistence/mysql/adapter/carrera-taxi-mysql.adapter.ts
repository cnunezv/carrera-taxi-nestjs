import { Inject, Injectable } from '@nestjs/common';
import { Pool, RowDataPacket } from 'mysql2/promise';
import { CarreraTaxiModel } from '../../../../../../domain/models/carrera-taxi.model';
import {
  CountCarrerasTaxiByUserPort,
  DeleteCarreraTaxiPort,
  GetAllCarrerasTaxiPort,
  GetCarreraTaxiByIdPort,
  SaveCarreraTaxiPort,
  UpdateCarreraTaxiPort,
} from '../../../../../../domain/ports/out';
import { CarreraTaxiId, UserId } from '../../../../../../domain/value-objects';
import { MYSQL_POOL } from '../config/mysql.config';
import { PersistenceException } from '../config/persistence.exception';
import { CarreraTaxiPersistenceResponse } from '../dto/response/carrera-taxi-persistence.response';
import { CarreraTaxiPersistenceMapper } from '../mapper/carrera-taxi-persistence.mapper';

const COLUMNS =
  'id, cliente, taxi, kilometros, barrio_inicio, barrio_llegada, cantidad_pasajeros, taxista, precio, ' +
  'duracion_minutos, registrada_por, creada_en, actualizada_en';

/** Adaptador de salida: implementa los puertos de carreras de taxi sobre MySQL con sentencias preparadas. */
@Injectable()
export class CarreraTaxiMySqlAdapter
  implements
    SaveCarreraTaxiPort,
    UpdateCarreraTaxiPort,
    GetCarreraTaxiByIdPort,
    GetAllCarrerasTaxiPort,
    DeleteCarreraTaxiPort,
    CountCarrerasTaxiByUserPort
{
  constructor(@Inject(MYSQL_POOL) private readonly pool: Pool) {}

  async save(carrera: CarreraTaxiModel): Promise<CarreraTaxiModel> {
    const r = CarreraTaxiPersistenceMapper.toRequest(carrera);
    try {
      await this.pool.execute(
        `INSERT INTO carreras_taxi (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id, r.cliente, r.taxi, r.kilometros, r.barrio_inicio, r.barrio_llegada, r.cantidad_pasajeros,
          r.taxista, r.precio, r.duracion_minutos, r.registrada_por, r.creada_en, r.actualizada_en,
        ],
      );
      return carrera;
    } catch (error) {
      throw new PersistenceException('guardar carrera', error);
    }
  }

  async update(carrera: CarreraTaxiModel): Promise<CarreraTaxiModel> {
    const r = CarreraTaxiPersistenceMapper.toRequest(carrera);
    try {
      await this.pool.execute(
        `UPDATE carreras_taxi SET cliente = ?, taxi = ?, kilometros = ?, barrio_inicio = ?, barrio_llegada = ?,
           cantidad_pasajeros = ?, taxista = ?, precio = ?, duracion_minutos = ?, actualizada_en = ?
         WHERE id = ?`,
        [
          r.cliente, r.taxi, r.kilometros, r.barrio_inicio, r.barrio_llegada, r.cantidad_pasajeros,
          r.taxista, r.precio, r.duracion_minutos, r.actualizada_en, r.id,
        ],
      );
      return carrera;
    } catch (error) {
      throw new PersistenceException('actualizar carrera', error);
    }
  }

  async getById(id: CarreraTaxiId): Promise<CarreraTaxiModel | null> {
    try {
      const [rows] = await this.pool.execute<CarreraTaxiPersistenceResponse[]>(
        `SELECT ${COLUMNS} FROM carreras_taxi WHERE id = ? LIMIT 1`,
        [id.value],
      );
      return rows.length ? CarreraTaxiPersistenceMapper.toModel(rows[0]) : null;
    } catch (error) {
      throw new PersistenceException('buscar carrera por id', error);
    }
  }

  async getAll(): Promise<CarreraTaxiModel[]> {
    try {
      const [rows] = await this.pool.query<CarreraTaxiPersistenceResponse[]>(
        `SELECT ${COLUMNS} FROM carreras_taxi ORDER BY creada_en DESC`,
      );
      return rows.map(CarreraTaxiPersistenceMapper.toModel);
    } catch (error) {
      throw new PersistenceException('listar carreras', error);
    }
  }

  async delete(id: CarreraTaxiId): Promise<void> {
    try {
      await this.pool.execute('DELETE FROM carreras_taxi WHERE id = ?', [id.value]);
    } catch (error) {
      throw new PersistenceException('eliminar carrera', error);
    }
  }

  async countByUser(userId: UserId): Promise<number> {
    try {
      const [rows] = await this.pool.execute<(RowDataPacket & { total: number })[]>(
        'SELECT COUNT(*) AS total FROM carreras_taxi WHERE registrada_por = ?',
        [userId.value],
      );
      return Number(rows[0]?.total ?? 0);
    } catch (error) {
      throw new PersistenceException('contar carreras del usuario', error);
    }
  }
}
