/**
 * Modelo de orden que consume la interfaz de usuario.
 *
 * Es deliberadamente independiente de los DTO del transporte: la página y los
 * componentes trabajan siempre con esta forma, aunque la API cambie sus
 * nombres de campos o su formato de fechas.
 */
export interface Order {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/**
 * Verifica en tiempo de ejecución que un valor desconocido cumple el contrato
 * de Order. El adaptador HTTP puede usarlo antes de entregar datos a la UI.
 */
export function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.orderId === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    typeof candidate.quantity === 'number' &&
    Number.isFinite(candidate.quantity) &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  );
}

/** Total monetario de la orden, útil para resúmenes y confirmaciones. */
export function getOrderTotal(order: Pick<Order, 'price' | 'quantity'>): number {
  return order.price * order.quantity;
}

/**
 * Formatea una fecha ISO para presentación. Si el valor no es una fecha
 * válida se devuelve el texto original en lugar de romper el render.
 */
export function formatOrderTimestamp(value: string, locale = 'es-CO'): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/** Ordena de la más recientemente actualizada a la más antigua. */
export function compareOrdersByUpdatedAtDesc(left: Order, right: Order): number {
  const leftTime = Date.parse(left.updatedAt);
  const rightTime = Date.parse(right.updatedAt);
  const safeLeft = Number.isNaN(leftTime) ? 0 : leftTime;
  const safeRight = Number.isNaN(rightTime) ? 0 : rightTime;

  return safeRight - safeLeft;
}