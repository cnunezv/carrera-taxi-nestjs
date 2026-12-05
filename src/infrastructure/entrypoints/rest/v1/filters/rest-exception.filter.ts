import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import {
  InvalidCredentialsException,
  InvalidTokenException,
  UserNotActiveException,
} from '../../../../../domain/exceptions/authentication.exception';
import { BusinessRuleException } from '../../../../../domain/exceptions/business-rule.exception';
import { DomainException } from '../../../../../domain/exceptions/domain.exception';
import { ForbiddenOperationException } from '../../../../../domain/exceptions/forbidden-operation.exception';
import { InvalidValueException } from '../../../../../domain/exceptions/invalid-value.exception';
import { CarreraTaxiNotFoundException, UserNotFoundException } from '../../../../../domain/exceptions/not-found.exception';
import { UserAlreadyExistsException } from '../../../../../domain/exceptions/user-already-exists.exception';
import { ApiErrorResponse } from '../dto/response/api-error.response';

/** Traduce las excepciones del dominio a códigos HTTP. El dominio no sabe nada de HTTP. */
const DOMAIN_STATUS: [new (...args: never[]) => DomainException, HttpStatus][] = [
  [InvalidValueException, HttpStatus.BAD_REQUEST],
  [InvalidCredentialsException, HttpStatus.UNAUTHORIZED],
  [InvalidTokenException, HttpStatus.UNAUTHORIZED],
  [UserNotActiveException, HttpStatus.FORBIDDEN],
  [ForbiddenOperationException, HttpStatus.FORBIDDEN],
  [UserNotFoundException, HttpStatus.NOT_FOUND],
  [CarreraTaxiNotFoundException, HttpStatus.NOT_FOUND],
  [UserAlreadyExistsException, HttpStatus.CONFLICT],
  [BusinessRuleException, HttpStatus.CONFLICT],
];

@Catch()
export class RestExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('RestExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Ocurrió un error interno. Intenta de nuevo.';
    let field: string | undefined;

    if (exception instanceof DomainException) {
      status = DOMAIN_STATUS.find(([type]) => exception instanceof type)?.[1] ?? HttpStatus.BAD_REQUEST;
      message = exception.message;
      if (exception instanceof InvalidValueException) field = exception.field;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      const raw = typeof body === 'string' ? body : (body as { message?: string | string[] }).message;
      message = Array.isArray(raw) ? raw.join(' ') : (raw ?? exception.message);
      if (status === HttpStatus.BAD_REQUEST && /JSON/.test(message)) message = 'El cuerpo de la petición no es un JSON válido.';
    } else {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }

    const payload: ApiErrorResponse = {
      statusCode: status,
      error: toTitle(HttpStatus[status] ?? 'ERROR'),
      message,
      ...(field ? { field } : {}),
      path: request.url,
      timestamp: new Date().toISOString(),
    };
    response.status(status).json(payload);
  }
}

const toTitle = (name: string): string =>
  name
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
