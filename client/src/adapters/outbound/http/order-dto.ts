/**
 * Representación de una orden tal como la devuelve la API HTTP.
 *
 * Este tipo pertenece exclusivamente al adaptador de salida: no contiene
 * comportamiento de dominio y debe mapearse antes de exponerse a la interfaz.
 * Las fechas permanecen como cadenas porque ese es su formato de transporte.
 */
export interface OrderDto {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/**
 * Envoltorio de transporte para el listado de órdenes.
 *
 * La colección viaja junto con el total informado por el servicio para que el
 * adaptador pueda validar la respuesta completa antes de convertirla al
 * modelo de dominio.
 */
export interface OrderListDto {
  readonly orders: OrderDto[];
  readonly count: number;
}