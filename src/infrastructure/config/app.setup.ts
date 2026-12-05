import { BadRequestException, INestApplication, RequestMethod, ValidationError, ValidationPipe, VersioningType } from '@nestjs/common';

/** Mensajes en español para los errores de forma (tipos). Las reglas del caso se validan en el dominio. */
const TYPE_MESSAGES: Record<string, (field: string) => string> = {
  isString: (f) => `${f} debe ser texto.`,
  isNumber: (f) => `${f} debe ser un número.`,
  isInt: (f) => `${f} debe ser un número entero.`,
  isIn: (f) => `${f} no tiene un valor permitido.`,
  maxLength: (f) => `${f} es demasiado largo.`,
  whitelistValidation: (f) => `${f} no es un campo permitido.`,
};

const toMessages = (errors: ValidationError[]): string[] =>
  errors.flatMap((error) =>
    Object.keys(error.constraints ?? {}).map((key) => (TYPE_MESSAGES[key] ?? ((f: string) => `${f} no es válido.`))(error.property)),
  );

/** Configuración común de la app (la usan main.ts y las pruebas e2e). */
export const configureApp = (app: INestApplication): void => {
  app.setGlobalPrefix('api', { exclude: [{ path: '/', method: RequestMethod.GET }] });
  app.enableVersioning({ type: VersioningType.URI });
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
      exceptionFactory: (errors) => new BadRequestException(toMessages(errors)),
    }),
  );
};
