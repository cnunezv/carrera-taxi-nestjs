import { Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { createPool, Pool } from 'mysql2/promise';
import {
  CountCarrerasTaxiByUserPort,
  DeleteCarreraTaxiPort,
  DeleteUserPort,
  GetAllCarrerasTaxiPort,
  GetAllUsersPort,
  GetCarreraTaxiByIdPort,
  GetUserByEmailPort,
  GetUserByIdPort,
  SaveCarreraTaxiPort,
  SaveUserPort,
  UpdateCarreraTaxiPort,
  UpdateUserPort,
} from '../../domain/ports/out';
import { CarreraTaxiMySqlAdapter } from '../adapters/out/persistence/mysql/adapter/carrera-taxi-mysql.adapter';
import { UserMySqlAdapter } from '../adapters/out/persistence/mysql/adapter/user-mysql.adapter';
import { buildMySqlPoolOptions, MYSQL_POOL } from '../adapters/out/persistence/mysql/config/mysql.config';

export const USER_PORTS = [SaveUserPort, UpdateUserPort, GetUserByIdPort, GetUserByEmailPort, GetAllUsersPort, DeleteUserPort];
export const CARRERA_TAXI_PORTS = [
  SaveCarreraTaxiPort,
  UpdateCarreraTaxiPort,
  GetCarreraTaxiByIdPort,
  GetAllCarrerasTaxiPort,
  DeleteCarreraTaxiPort,
  CountCarrerasTaxiByUserPort,
];

/**
 * Conecta cada puerto de salida con su adaptador MySQL. Para cambiar de motor
 * bastaría con otro adaptador y cambiar estas líneas: el dominio y los casos de uso no se tocan.
 */
@Module({
  providers: [
    { provide: MYSQL_POOL, useFactory: (): Pool => createPool(buildMySqlPoolOptions()) },
    UserMySqlAdapter,
    CarreraTaxiMySqlAdapter,
    ...USER_PORTS.map((port) => ({ provide: port, useExisting: UserMySqlAdapter })),
    ...CARRERA_TAXI_PORTS.map((port) => ({ provide: port, useExisting: CarreraTaxiMySqlAdapter })),
  ],
  exports: [MYSQL_POOL, ...USER_PORTS, ...CARRERA_TAXI_PORTS],
})
export class PersistenceModule implements OnApplicationShutdown {
  constructor(@Inject(MYSQL_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
