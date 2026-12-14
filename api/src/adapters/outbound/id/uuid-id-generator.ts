/**
 * Adaptador basado en UUID v4. La fábrica puede sustituirse en pruebas sin
 * acoplar la aplicación al módulo crypto de Node.
 */
import { randomUUID } from 'node:crypto';

import {
  IdGenerationError,
  IdGenerator,
  normalizeOrderId,
  OrderId,
} from '../../../application/ports/id-generator';

export type UuidFactory = () => string;

export class UuidIdGenerator implements IdGenerator {
  private readonly uuidFactory: UuidFactory;

  constructor(uuidFactory: UuidFactory = randomUUID) {
    if (typeof uuidFactory !== 'function') {
      throw new IdGenerationError('La fábrica UUID configurada no es válida.');
    }

    this.uuidFactory = uuidFactory;
  }

  generate(): OrderId {
    try {
      return normalizeOrderId(this.uuidFactory());
    } catch (error) {
      if (error instanceof IdGenerationError) {
        throw error;
      }

      throw new IdGenerationError(
        'No fue posible generar el identificador único de la orden.',
        { cause: error },
      );
    }
  }
}

export function createUuidIdGenerator(uuidFactory?: UuidFactory): IdGenerator {
  return new UuidIdGenerator(uuidFactory);
}