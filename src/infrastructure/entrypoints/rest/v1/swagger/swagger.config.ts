import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const BEARER_AUTH = 'JWT';

const DESCRIPTION = `
API REST del **ejercicio 19 (carrera de taxi)** del examen final de Desarrollo Web, hecha con NestJS y arquitectura hexagonal.

**Cómo enviar el JWT**
1. Ejecuta \`POST /api/v1/auth/login\` con correo y contraseña.
2. Copia el valor de \`accessToken\` de la respuesta.
3. Pulsa **Authorize** y pégalo (sin escribir "Bearer"). Swagger lo enviará como \`Authorization: Bearer <token>\`.

**Permisos**
| Operación | ADMIN | MEMBER | REVIEWER |
|---|---|---|---|
| Crear, listar y eliminar usuarios | Sí | No | No |
| Consultar y editar usuario | Cualquiera | Solo el suyo | Solo el suyo |
| Listar y consultar carreras | Sí | Sí | Sí |
| Registrar carrera | Sí | Sí | No |
| Editar carrera | Cualquiera | Solo las que registró | No |
| Eliminar carrera | Sí | No | No |
`;

export const setupSwagger = (app: INestApplication): void => {
  const config = new DocumentBuilder()
    .setTitle('CarreraTaxi API — NestJS hexagonal')
    .setDescription(DESCRIPTION)
    .setVersion('1.0.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Pega aquí el accessToken del login.' }, BEARER_AUTH)
    .addTag('Autenticación', 'Inicio de sesión con JWT.')
    .addTag('Usuarios', 'CRUD de usuarios con roles.')
    .addTag('Carreras de taxi', 'CRUD de la entidad del ejercicio 19.')
    .addTag('Salud', 'Estado del servicio.')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    jsonDocumentUrl: 'api/docs-json',
    swaggerOptions: { persistAuthorization: true, tagsSorter: 'alpha' },
    customSiteTitle: 'CarreraTaxi API',
  });
};
