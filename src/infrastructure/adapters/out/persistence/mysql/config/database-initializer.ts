import { Inject, Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Pool } from 'mysql2/promise';
import { EnsureAdminUseCase } from '../../../../../../application/ports/in/ensure-admin.use-case';
import { CarreraTaxiApplicationMapper } from '../../../../../../application/mappers/carrera-taxi-application.mapper';
import { CarreraTaxiModel } from '../../../../../../domain/models/carrera-taxi.model';
import { GetAllCarrerasTaxiPort, GetUserByEmailPort, SaveCarreraTaxiPort } from '../../../../../../domain/ports/out';
import { UserEmail } from '../../../../../../domain/value-objects';
import { MYSQL_POOL } from './mysql.config';
import { SCHEMA_STATEMENTS } from './schema';

const SAMPLE_CARRERAS = [
  { cliente: 'María Fernanda Pájaro', taxi: 'UAK512', kilometros: 6.4, barrioInicio: 'El Recreo', barrioLlegada: 'Centro Histórico', cantidadPasajeros: 2, taxista: 'Jorge Luis Marrugo', precio: 14000, duracionMinutos: 25 },
  { cliente: 'Andrés Felipe Torres', taxi: 'TZN903', kilometros: 3.2, barrioInicio: 'Manga', barrioLlegada: 'Bocagrande', cantidadPasajeros: 1, taxista: 'Wilson Herrera Julio', precio: 9000, duracionMinutos: 12 },
  { cliente: 'Luisa Cabarcas Díaz', taxi: 'UAK512', kilometros: 11.8, barrioInicio: 'Crespo', barrioLlegada: 'Ternera', cantidadPasajeros: 4, taxista: 'Jorge Luis Marrugo', precio: 24000, duracionMinutos: 40 },
];

/**
 * Al arrancar: aplica el esquema, crea el administrador de prueba (ADMIN_EMAIL / ADMIN_PASSWORD)
 * y, si la tabla está vacía, registra tres carreras de ejemplo a nombre de ese administrador.
 */
@Injectable()
export class DatabaseInitializer implements OnApplicationBootstrap {
  private readonly logger = new Logger('DatabaseInitializer');

  constructor(
    @Inject(MYSQL_POOL) private readonly pool: Pool,
    private readonly ensureAdmin: EnsureAdminUseCase,
    private readonly getUserByEmail: GetUserByEmailPort,
    private readonly getAllCarreras: GetAllCarrerasTaxiPort,
    private readonly saveCarrera: SaveCarreraTaxiPort,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const env = process.env;
    if (env.DB_MIGRATE_ON_STARTUP === 'false') return;

    for (const statement of SCHEMA_STATEMENTS) await this.pool.query(statement);
    this.logger.log(`Migración aplicada: ${SCHEMA_STATEMENTS.length} tablas verificadas.`);

    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
      this.logger.warn('No se creó el administrador: faltan ADMIN_EMAIL o ADMIN_PASSWORD.');
      return;
    }
    const result = await this.ensureAdmin.execute({
      nombre: env.ADMIN_NAME ?? 'Administrador de prueba',
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
    });
    this.logger.log(result === 'created' ? 'Administrador de prueba creado.' : 'El administrador de prueba ya existía.');

    if (env.SEED_SAMPLE_DATA === 'false') return;
    if ((await this.getAllCarreras.getAll()).length > 0) return;
    const admin = await this.getUserByEmail.getByEmail(new UserEmail(env.ADMIN_EMAIL));
    if (!admin) return;
    for (const sample of SAMPLE_CARRERAS) {
      await this.saveCarrera.save(CarreraTaxiModel.create(CarreraTaxiApplicationMapper.toData(sample), admin.id));
    }
    this.logger.log(`Se registraron ${SAMPLE_CARRERAS.length} carreras de ejemplo.`);
  }
}
