import { Order } from '../../../domain/order';
import type { OrderLine, OrderSnapshot, OrderStatus } from '../../../domain/order';

/**
 * Atributo que actua como clave de particion de la tabla de ordenes.
 * Se mantiene en un unico lugar para que el mapeo y las condiciones de
 * escritura usen exactamente el mismo nombre que la infraestructura.
 */
export const ORDER_ITEM_PARTITION_KEY = 'orderId';

/**
 * Representacion persistida de una linea de la orden. Se mantiene separada
 * del tipo de dominio para que un cambio en DynamoDB no obligue a cambiar
 * la entidad Order.
 */
export interface OrderItemLineRecord {
  lineId: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Forma plana de un item de la tabla de ordenes. Los nombres coinciden con
 * los atributos esperados por DynamoDB y el indice abierto permite agregar
 * atributos de soporte sin romper el contrato de persistencia.
 */
export interface OrderItemRecord {
  orderId: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  status?: OrderStatus;
  lines?: OrderItemLineRecord[];
  createdAt: string;
  updatedAt: string;
  [attribute: string]: unknown;
}

/** Alias de compatibilidad para consumidores que nombran el item como OrderItem. */
export type OrderItem = OrderItemRecord;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toLineRecords(lines: readonly OrderLine[] | undefined): OrderItemLineRecord[] {
  return (lines ?? []).map((line) => ({
    lineId: line.lineId,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
  }));
}

function toOrderLines(lines: readonly OrderItemLineRecord[] | undefined): OrderLine[] {
  return (lines ?? []).map((line) => ({
    lineId: line.lineId,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
  }));
}

/**
 * Convierte el agregado de dominio en el item que se escribe en DynamoDB.
 * Se trabaja sobre la fotografia inmutable para no filtrar referencias del
 * dominio hacia el cliente de AWS.
 */
export function toOrderItemRecord(order: Order): OrderItemRecord {
  const snapshot: OrderSnapshot = order.toPrimitives();

  return {
    orderId: snapshot.orderId,
    name: snapshot.name,
    description: snapshot.description,
    price: snapshot.price,
    quantity: snapshot.quantity,
    status: snapshot.status,
    lines: toLineRecords(snapshot.lines),
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  };
}

/**
 * Reconstruye el agregado desde un item de DynamoDB. La validacion de negocio
 * queda en manos de Order.create; el adaptador solo traduce la forma de los
 * datos y no duplica reglas del dominio.
 */
export function toOrderFromItem(item: OrderItemRecord): Order {
  return Order.create({
    orderId: item.orderId,
    name: item.name,
    description: item.description,
    price: item.price,
    quantity: item.quantity,
    status: item.status,
    lines: toOrderLines(item.lines),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  });
}

/**
 * Verificacion defensiva para lecturas crudas del DocumentClient antes de
 * intentar reconstruir el dominio. Evita que un item incompleto produzca
 * errores poco claros en la capa de aplicacion.
 */
export function isOrderItemRecord(value: unknown): value is OrderItemRecord {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.orderId === 'string' &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.price === 'number' &&
    typeof value.quantity === 'number' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export class OrderItemMapper {
  static toItem(order: Order): OrderItemRecord {
    return toOrderItemRecord(order);
  }

  static toDomain(item: OrderItemRecord): Order {
    return toOrderFromItem(item);
  }
}

export const mapOrderToItem = toOrderItemRecord;
export const mapItemToOrder = toOrderFromItem;