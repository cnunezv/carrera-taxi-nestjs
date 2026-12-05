/**
 * Base de todas las excepciones del dominio. No conoce códigos HTTP:
 * el punto de entrada REST decide cómo traducir cada una.
 */
export abstract class DomainException extends Error {
  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
