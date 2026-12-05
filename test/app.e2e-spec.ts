import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { EnsureAdminUseCase } from '../src/application/ports/in/ensure-admin.use-case';
import { MYSQL_POOL } from '../src/infrastructure/adapters/out/persistence/mysql/config/mysql.config';
import { configureApp } from '../src/infrastructure/config/app.setup';
import { setupSwagger } from '../src/infrastructure/entrypoints/rest/v1/swagger/swagger.config';
import { CARRERA_TAXI_PORTS, USER_PORTS } from '../src/infrastructure/config/persistence.module';
import { InMemoryCarreraTaxiAdapter, InMemoryUserAdapter } from './support/in-memory.adapters';

/**
 * Prueba la API completa por HTTP (controladores, guards, casos de uso, dominio y JWT reales)
 * cambiando solo el adaptador de persistencia por uno en memoria.
 */
describe('API REST v1 (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  let adminToken: string;

  const carrera = {
    cliente: 'Pedro Pérez Julio', taxi: 'xmb-274', kilometros: 7.5, barrioInicio: 'El Recreo', barrioLlegada: 'Getsemaní',
    cantidadPasajeros: 2, taxista: 'Juan Carlos Gómez', precio: 15000, duracionMinutos: 30,
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'secreto-de-pruebas-e2e-1234567890';
    process.env.DB_MIGRATE_ON_STARTUP = 'false';
    process.env.BCRYPT_ROUNDS = '4';

    const users = new InMemoryUserAdapter();
    const carreras = new InMemoryCarreraTaxiAdapter();
    let builder = Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MYSQL_POOL)
      .useValue({ end: async () => undefined });
    for (const port of USER_PORTS) builder = builder.overrideProvider(port).useValue(users);
    for (const port of CARRERA_TAXI_PORTS) builder = builder.overrideProvider(port).useValue(carreras);

    const moduleRef = await builder.compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    setupSwagger(app);
    await app.init();
    await moduleRef.get(EnsureAdminUseCase).execute({ nombre: 'Admin E2E', email: 'admin@e2e.co', password: 'Admin2026' });

    http = request(app.getHttpServer());
    const login = await http.post('/api/v1/auth/login').send({ email: 'admin@e2e.co', password: 'Admin2026' }).expect(200);
    adminToken = login.body.accessToken;
  });

  afterAll(async () => app.close());

  const asAdmin = (req: request.Test) => req.set('Authorization', `Bearer ${adminToken}`);

  it('GET /api/health es público', async () => {
    await http.get('/api/health').expect(200, /UP/);
  });

  it('las rutas protegidas piden el JWT', async () => {
    const res = await http.get('/api/v1/carreras-taxi').expect(401);
    expect(res.body.message).toContain('Authorization: Bearer');
    await http.get('/api/v1/carreras-taxi').set('Authorization', 'Bearer token-falso').expect(401);
  });

  it('el login falla con contraseña incorrecta', async () => {
    await http.post('/api/v1/auth/login').send({ email: 'admin@e2e.co', password: 'otra' }).expect(401);
  });

  it('CRUD de usuarios y permisos por rol', async () => {
    const created = await asAdmin(http.post('/api/v1/users'))
      .send({ nombre: 'Rafael Revisor', email: 'revisor@e2e.co', password: 'Revisor2026', rol: 'REVIEWER' })
      .expect(201);
    expect(created.body).not.toHaveProperty('password');
    const id = created.body.id;

    await asAdmin(http.get(`/api/v1/users/${id}`)).expect(200);
    await asAdmin(http.patch(`/api/v1/users/${id}`)).send({ nombre: 'Rafael Ruiz' }).expect(200);
    expect((await asAdmin(http.get('/api/v1/users')).expect(200)).body).toHaveLength(2);

    const reviewerToken = (await http.post('/api/v1/auth/login').send({ email: 'revisor@e2e.co', password: 'Revisor2026' })).body.accessToken;
    await http.get('/api/v1/users').set('Authorization', `Bearer ${reviewerToken}`).expect(403);
    await http.get('/api/v1/carreras-taxi').set('Authorization', `Bearer ${reviewerToken}`).expect(200);
    const denied = await http.post('/api/v1/carreras-taxi').set('Authorization', `Bearer ${reviewerToken}`).send(carrera).expect(403);
    expect(denied.body.message).toContain('REVIEWER');

    await asAdmin(http.delete(`/api/v1/users/${id}`)).expect(204);
    await asAdmin(http.get(`/api/v1/users/${id}`)).expect(404);
  });

  it('CRUD de carreras con reglas del dominio', async () => {
    const created = await asAdmin(http.post('/api/v1/carreras-taxi')).send(carrera).expect(201);
    expect(created.body).toMatchObject({ taxi: 'XMB274', precioPorKilometro: 2000, velocidadPromedioKmH: 15 });
    const id = created.body.id;

    await asAdmin(http.get(`/api/v1/carreras-taxi/${id}`)).expect(200);
    const updated = await asAdmin(http.patch(`/api/v1/carreras-taxi/${id}`)).send({ precio: 18000 }).expect(200);
    expect(updated.body.precioPorKilometro).toBe(2400);

    const invalid = await asAdmin(http.post('/api/v1/carreras-taxi')).send({ ...carrera, cantidadPasajeros: 5 }).expect(400);
    expect(invalid.body).toMatchObject({ field: 'cantidadPasajeros' });
    const badType = await asAdmin(http.post('/api/v1/carreras-taxi')).send({ ...carrera, precio: 'mucho' }).expect(400);
    expect(badType.body.message).toBe('precio debe ser un número.');

    await asAdmin(http.delete(`/api/v1/carreras-taxi/${id}`)).expect(204);
    await asAdmin(http.get(`/api/v1/carreras-taxi/${id}`)).expect(404);
  });

  it('publica la documentación OpenAPI con autenticación Bearer', async () => {
    const res = await http.get('/api/docs-json').expect(200);
    expect(res.body.components.securitySchemes.JWT).toMatchObject({ type: 'http', scheme: 'bearer' });
    expect(Object.keys(res.body.paths)).toEqual(expect.arrayContaining(['/api/v1/carreras-taxi/{id}', '/api/v1/users/{id}']));
  });
});
