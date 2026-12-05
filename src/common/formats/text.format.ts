/** Quita espacios al inicio y al final y deja un solo espacio entre palabras. */
export const normalizeSpaces = (value: string): string => value.trim().replace(/\s+/g, ' ');
