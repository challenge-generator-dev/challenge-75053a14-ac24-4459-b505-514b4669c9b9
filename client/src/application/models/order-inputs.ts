import type { Order } from '../../domain/order';
import {
  parseOrderFormNumber,
  type OrderFormValues,
} from '../../domain/order-form-values';

/**
 * Entrada tipada para crear una orden. La capa de aplicación recibe números
 * ya normalizados; los textos del formulario no cruzan esta frontera.
 */
export interface CreateOrderInput {
  name: string;
  description: string;
  price: number;
  quantity: number;
}

/**
 * Entrada parcial para actualizar una orden. Solo las propiedades presentes
 * se envían en el PUT; el resto conserva su valor en el servidor.
 */
export interface UpdateOrderInput {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
}

export class OrderInputConversionError extends Error {
  readonly field: 'price' | 'quantity';

  constructor(field: 'price' | 'quantity', message: string) {
    super(message);
    this.name = 'OrderInputConversionError';
    this.field = field;
  }
}

function toPrice(raw: string): number {
  const price = parseOrderFormNumber(raw);

  if (price === null) {
    throw new OrderInputConversionError(
      'price',
      `El valor "${raw}" no puede convertirse en un precio válido.`,
    );
  }

  return price;
}

function toQuantity(raw: string): number {
  const quantity = parseOrderFormNumber(raw);

  if (quantity === null || !Number.isInteger(quantity)) {
    throw new OrderInputConversionError(
      'quantity',
      `El valor "${raw}" no puede convertirse en una cantidad entera válida.`,
    );
  }

  return quantity;
}

/** Convierte el formulario completo en una entrada de creación. */
export function toCreateOrderInput(values: OrderFormValues): CreateOrderInput {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    price: toPrice(values.price),
    quantity: toQuantity(values.quantity),
  };
}

/**
 * Convierte el formulario en una entrada de actualización. Los campos vacíos
 * se omiten para no sobrescribir accidentalmente datos existentes; la
 * descripción sí puede enviarse vacía si el formulario la trae vacía y el
 * resto de campos está presente, permitiendo limpiar ese texto.
 */
export function toUpdateOrderInput(values: OrderFormValues): UpdateOrderInput {
  const input: UpdateOrderInput = {};
  const name = values.name.trim();
  const description = values.description.trim();

  if (name !== '') {
    input.name = name;
  }

  if (description !== '' || values.description.length > 0) {
    input.description = description;
  }

  if (values.price.trim() !== '') {
    input.price = toPrice(values.price);
  }

  if (values.quantity.trim() !== '') {
    input.quantity = toQuantity(values.quantity);
  }

  return input;
}

/**
 * Aplica una entrada parcial sobre una orden en memoria. Sirve para refrescar
 * la lista tras un PUT sin esperar un GET adicional, conservando las marcas
 * de tiempo que solo el servidor puede emitir.
 */
export function mergeOrderWithInput(order: Order, input: UpdateOrderInput): Order {
  return {
    ...order,
    name: input.name ?? order.name,
    description: input.description ?? order.description,
    price: input.price ?? order.price,
    quantity: input.quantity ?? order.quantity,
  };
}