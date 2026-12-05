/** Base de los value objects: se comparan por valor y no cambian después de creados. */
export abstract class ValueObject<T> {
  protected constructor(readonly value: T) {
    Object.freeze(this);
  }

  equals(other: ValueObject<T> | null | undefined): boolean {
    return other !== null && other !== undefined && other.constructor === this.constructor && other.value === this.value;
  }

  toString(): string {
    return String(this.value);
  }
}
