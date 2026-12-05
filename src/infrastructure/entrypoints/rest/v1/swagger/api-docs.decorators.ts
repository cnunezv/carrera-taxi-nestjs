import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiErrorResponse } from '../dto/response/api-error.response';

type ErrorCode = 400 | 401 | 403 | 404 | 409;

const DOCS: Record<ErrorCode, () => MethodDecorator & ClassDecorator> = {
  400: () => ApiBadRequestResponse({ type: ApiErrorResponse, description: 'Datos inválidos o una regla del caso no se cumple.' }),
  401: () => ApiUnauthorizedResponse({ type: ApiErrorResponse, description: 'Falta el JWT, es inválido o expiró.' }),
  403: () => ApiForbiddenResponse({ type: ApiErrorResponse, description: 'El rol o las reglas del caso no permiten la operación.' }),
  404: () => ApiNotFoundResponse({ type: ApiErrorResponse, description: 'El registro no existe.' }),
  409: () => ApiConflictResponse({ type: ApiErrorResponse, description: 'Conflicto con los datos existentes.' }),
};

/** Documenta en Swagger las respuestas de error de una ruta. */
export const ApiErrors = (...codes: ErrorCode[]) => applyDecorators(...codes.map((code) => DOCS[code]()));
