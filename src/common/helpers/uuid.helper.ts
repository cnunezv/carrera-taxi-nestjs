import { randomUUID } from 'node:crypto';

/** Genera identificadores UUID v4 para los registros nuevos. */
export const generateUuid = (): string => randomUUID();

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: string): boolean => UUID_PATTERN.test(value);
