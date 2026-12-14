import type { Order } from './order';

/**
 * Valores controlados del formulario de órdenes.
 *
 * Los campos numéricos viajan como texto mientras la persona escribe: así se
 * evita convertir cadenas vacías en cero y se conserva exactamente lo tecleado
 * cuando la API rechaza el envío. La conversión a number ocurre al construir
 * la entrada de aplicación, nunca dentro del componente visual.
 */
export interface OrderFormValues {
  name: string;
  description: string;
  price: string;
  quantity: string;
}

export interface OrderFormErrors {
  name?: string;
  description?: string;
  price?: string;
  quantity?: string;
}

export const EMPTY_ORDER_FORM_VALUES: Readonly<OrderFormValues> = Object.freeze({
  name: '',
  description: '',
  price: '',
  quantity: '',
});

export function createEmptyOrderFormValues(): OrderFormValues {
  return { ...EMPTY_ORDER_FORM_VALUES };
}

/** Precarga el formulario al editar una orden existente. */
export function orderToFormValues(order: Order): OrderFormValues {
  return {
    name: order.name,
    description: order.description,
    price: Number.isFinite(order.price) ? String(order.price) : '',
    quantity: Number.isFinite(order.quantity) ? String(order.quantity) : '',
  };
}

/**
 * Convierte un campo numérico del formulario a number.
 * Acepta coma decimal por usabilidad, pero rechaza textos parcialmente
 * numéricos como "12abc" que parseFloat interpretaría silenciosamente.
 */
export function parseOrderFormNumber(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.');

  if (normalized === '' || !/^-?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function validateOrderFormValues(values: OrderFormValues): OrderFormErrors {
  const errors: OrderFormErrors = {};
  const name = values.name.trim();
  const description = values.description.trim();

  if (name.length === 0) {
    errors.name = 'El nombre de la orden es obligatorio.';
  } else if (name.length > 80) {
    errors.name = 'El nombre no puede superar los 80 caracteres.';
  }

  if (description.length > 500) {
    errors.description = 'La descripción no puede superar los 500 caracteres.';
  }

  if (values.price.trim() === '') {
    errors.price = 'El precio es obligatorio.';
  } else {
    const price = parseOrderFormNumber(values.price);
    if (price === null) {
      errors.price = 'Ingresa un precio numérico válido.';
    } else if (price < 0) {
      errors.price = 'El precio no puede ser negativo.';
    }
  }

  if (values.quantity.trim() === '') {
    errors.quantity = 'La cantidad es obligatoria.';
  } else {
    const quantity = parseOrderFormNumber(values.quantity);
    if (quantity === null || !Number.isInteger(quantity)) {
      errors.quantity = 'Ingresa una cantidad entera válida.';
    } else if (quantity < 1) {
      errors.quantity = 'La cantidad debe ser al menos 1.';
    }
  }

  return errors;
}