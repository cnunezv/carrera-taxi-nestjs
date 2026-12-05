# CarreraTaxi API: NestJS con arquitectura hexagonal

Examen final de **Desarrollo de Software Web**, Universidad de Cartagena.
**Estudiante:** Carlos Andrés Núñez Vargas (código 7502510027, grupo A1).
**Ejercicio 19:** carrera (servicio) de taxi. **Framework:** NestJS 11 con TypeScript.

| | |
|---|---|
| API publicada | https://carrera-taxi-nestjs.onrender.com |
| Swagger / OpenAPI | https://carrera-taxi-nestjs.onrender.com/api/docs |
| Colección de Postman | [`postman/CarreraTaxi-NestJS.postman_collection.json`](postman/CarreraTaxi-NestJS.postman_collection.json) |

> El servicio está en el plan gratuito de Render: si lleva un rato sin uso, la primera petición tarda cerca de un minuto.

Las credenciales del administrador de prueba no están en este repositorio; se entregan en el PDF de Moodle.

## Qué hace

- **Usuarios:** crear, consultar, listar, actualizar y eliminar. Las contraseñas se guardan con bcrypt y nunca salen en las respuestas.
- **Autenticación:** `POST /api/v1/auth/login` entrega un JWT (HS256, 1 hora). Todas las demás rutas, salvo `/api/health`, piden `Authorization: Bearer <token>`.
- **Carreras de taxi:** crear, consultar por id, listar, actualizar y eliminar, con las reglas del caso y permisos por rol.
- **Persistencia:** MySQL (Clever Cloud en producción). El esquema se aplica solo al arrancar.

### Permisos

| Operación | ADMIN | MEMBER | REVIEWER |
|---|:-:|:-:|:-:|
| Crear, listar y eliminar usuarios | ✔ | ✘ | ✘ |
| Consultar y editar un usuario | cualquiera | solo el suyo | solo el suyo |
| Cambiar rol o estado de una cuenta | ✔ | ✘ | ✘ |
| Listar y consultar carreras | ✔ | ✔ | ✔ |
| Registrar carrera | ✔ | ✔ | ✘ |
| Editar carrera | cualquiera | solo las que registró | ✘ |
| Eliminar carrera | ✔ | ✘ | ✘ |

### Reglas del ejercicio 19 (en el dominio)

| Dato | Regla |
|---|---|
| Cliente, taxista, barrios | Entre 3 y 100 caracteres; se limpian los espacios repetidos. |
| Taxi | Placa colombiana ABC123. `"uak-512"` se guarda como `UAK512`. |
| Kilómetros | Mayor que 0, máximo 1000, dos decimales. |
| Pasajeros | De 1 a 4. |
| Precio | Mayor que 0 COP, máximo 10.000.000, dos decimales. |
| Duración | Minutos enteros entre 1 y 1440. |
| Velocidad promedio | No puede superar 120 km/h (regla que cruza kilómetros y duración). |
| Relación con el usuario | Cada carrera guarda quién la registró. No se puede eliminar un usuario que tenga carreras; se desactiva. |

El modelo calcula además el **precio por kilómetro**, la **velocidad promedio** y si la carrera fue **dentro del mismo barrio**.

## Arquitectura hexagonal

Las dependencias apuntan hacia adentro: el controlador llama a un caso de uso (puerto de entrada), el caso de uso trabaja con el dominio y usa puertos de salida, y los adaptadores implementan esos puertos con MySQL, bcrypt y JWT. El dominio y la aplicación no importan nada de NestJS ni de MySQL.

```
src/
├── common/                      helpers, formatos y utilidades (uuid, texto, números)
├── domain/
│   ├── constants/               roles, estados y límites de las reglas
│   ├── exceptions/              excepciones del dominio (sin códigos HTTP)
│   ├── value-objects/           un objeto por dato, cada uno se valida al crearse
│   ├── models/                  UserModel, CarreraTaxiModel, Actor
│   └── ports/out/               SaveUserPort, GetCarreraTaxiByIdPort, TokenPort, PasswordHasherPort…
├── application/
│   ├── dto/command | queries | request | response
│   ├── mappers/
│   ├── ports/in/                CreateCarreraTaxiUseCase, LoginUseCase, …
│   └── services/                CreateCarreraTaxiService, LoginService, … (clases simples, sin decoradores)
├── infrastructure/
│   ├── adapters/out/
│   │   ├── persistence/mysql/   config, dto/request, dto/response, mapper, adapter (UserMySqlAdapter, CarreraTaxiMySqlAdapter)
│   │   └── security/            BcryptPasswordHasherAdapter, JwtTokenAdapter
│   ├── entrypoints/rest/v1/     controllers, dto, mappers, security (guards), filters, swagger
│   └── config/                  módulos de Nest: aquí se conectan puertos y adaptadores
├── app.module.ts
└── main.ts
```

No hay un servicio REST externo en este caso, así que no existe la carpeta `adapters/out/rest`.

**Dónde está cada cosa que pide el examen:**

- Validación del JWT: `infrastructure/entrypoints/rest/v1/security/jwt-auth.guard.ts` → `application/services/authenticate-token.service.ts`.
- Permisos por rol: `security/roles.guard.ts` y el decorador `@Roles(...)` en cada controlador.
- Permisos que dependen de los datos: `CarreraTaxiModel.puedeSerModificadaPor()` y los servicios de usuarios.
- Reglas del caso: `domain/value-objects/` y `domain/models/carrera-taxi.model.ts`.

## Ejecutar en local

Requisitos: Node 20 o superior y un MySQL 8.

```bash
npm ci
cp .env.example .env      # completa DB_*, JWT_SECRET, ADMIN_EMAIL y ADMIN_PASSWORD
npm run build && npm start
```

O con Docker: `docker compose up --build` (API en http://localhost:3000, Swagger en `/api/docs`).

## Pruebas

```bash
npm test             # unitarias: value objects, modelos y casos de uso con adaptadores en memoria
npm run test:e2e     # HTTP completo (guards, JWT, controladores) con persistencia en memoria
BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... bash tests/smoke.sh
```

GitHub Actions corre todo en cada push: tipos, pruebas unitarias y e2e, y luego levanta la API contra un MySQL 8.4 real para ejecutar la prueba de humo y la colección de Postman con Newman.

## Probar con Postman

1. Importa `postman/CarreraTaxi-NestJS.postman_collection.json`.
2. En la colección, pestaña **Variables**: `baseUrl` ya apunta al backend publicado; escribe `adminEmail` y `adminPassword` con los datos del PDF.
3. **Run collection**. Los tokens se guardan solos en `adminToken`, `memberToken` y `reviewerToken`. La colección crea sus propios usuarios de prueba y los borra al final.

## Despliegue

- **Base de datos:** MySQL gratuito en Clever Cloud. La app acepta directamente las variables `MYSQL_ADDON_*`.
- **API:** servicio web Node en Render (`render.yaml`): `npm ci && npm run build`, `npm start`, health check en `/api/health`.
- **Variables:** `JWT_SECRET` (la genera Render), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DB_POOL_SIZE=3` y las de la base.
