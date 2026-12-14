/**
 * Puerto de salida que desacopla los casos de uso del mecanismo concreto
 * utilizado para producir identificadores únicos de órdenes.
 */
export type OrderId = string;

export interface IdGenerator {
  generate(): OrderId;
}

export type OrderIdGenerator = IdGenerator;

export const ID_GENERATOR = Symbol('IdGenerator');

const MAX_ORDER_ID_LENGTH = 128;

export class IdGenerationError extends Error {
  readonly code = 'ID_GENERATION_FAILED';

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'IdGenerationError';
  }
}

export function isOrderId(value: unknown): value is OrderId {
  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= MAX_ORDER_ID_LENGTH;
}

export function normalizeOrderId(value: unknown): OrderId {
  if (!isOrderId(value)) {
    throw new IdGenerationError(
      `El identificador generado debe ser un texto no vacío de máximo ${MAX_ORDER_ID_LENGTH} caracteres.`,
    );
  }

  return value.trim();
}