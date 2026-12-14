/**
 * Error funcional normalizado que la interfaz puede presentar sin conocer
 * detalles de HTTP. Los adaptadores traducen sus fallos técnicos a esta forma.
 */
export type OrdersGatewayErrorKind =
  | 'validation'
  | 'not-found'
  | 'network'
  | 'timeout'
  | 'server'
  | 'unknown';

export interface OrdersGatewayErrorParams {
  kind: OrdersGatewayErrorKind;
  message: string;
  code?: string | null;
  status?: number | null;
  orderId?: string | null;
  fieldErrors?: Readonly<Record<string, string>>;
  cause?: unknown;
}

export class OrdersGatewayError extends Error {
  readonly kind: OrdersGatewayErrorKind;
  readonly code: string | null;
  readonly status: number | null;
  readonly orderId: string | null;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly cause: unknown;

  constructor(params: OrdersGatewayErrorParams) {
    super(params.message);
    this.name = 'OrdersGatewayError';
    this.kind = params.kind;
    this.code = params.code ?? null;
    this.status = params.status ?? null;
    this.orderId = params.orderId ?? null;
    this.fieldErrors = params.fieldErrors ?? {};
    this.cause = params.cause;
  }

  static validation(
    message: string,
    options: {
      code?: string | null;
      status?: number | null;
      fieldErrors?: Readonly<Record<string, string>>;
      cause?: unknown;
    } = {},
  ): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'validation', message, ...options });
  }

  static notFound(orderId: string, message?: string): OrdersGatewayError {
    return new OrdersGatewayError({
      kind: 'not-found',
      orderId,
      message: message ?? `La orden "${orderId}" no existe o ya fue eliminada.`,
    });
  }

  static network(message: string, cause?: unknown): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'network', message, cause });
  }

  static timeout(message: string, cause?: unknown): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'timeout', message, cause });
  }

  static server(
    message: string,
    status: number | null = null,
    cause?: unknown,
  ): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'server', message, status, cause });
  }

  /**
   * Último recurso para errores no tipados. Conserva el mensaje original si
   * es legible y marca el fallo como no reintentable por defecto.
   */
  static fromUnknown(
    error: unknown,
    fallbackMessage = 'Ocurrió un error inesperado al gestionar las órdenes.',
  ): OrdersGatewayError {
    if (error instanceof OrdersGatewayError) {
      return error;
    }

    if (error instanceof Error) {
      return new OrdersGatewayError({
        kind: 'unknown',
        message: error.message.length > 0 ? error.message : fallbackMessage,
        cause: error,
      });
    }

    return new OrdersGatewayError({
      kind: 'unknown',
      message: fallbackMessage,
      cause: error,
    });
  }

  /** Indica si tiene sentido ofrecer un reintento sin cambiar los datos. */
  get isRetryable(): boolean {
    return this.kind === 'network' || this.kind === 'timeout' || this.kind === 'server';
  }

  /** Mensaje seguro para mostrar en la interfaz. */
  get userMessage(): string {
    switch (this.kind) {
      case 'validation':
        return this.message;
      case 'not-found':
        return this.message;
      case 'network':
        return 'No fue posible contactar la API. Verifica tu conexión e inténtalo de nuevo.';
      case 'timeout':
        return 'La API tardó demasiado en responder. Inténtalo de nuevo.';
      case 'server':
        return 'La API no pudo completar la operación. Inténtalo más tarde.';
      default:
        return this.message.length > 0
          ? this.message
          : 'Ocurrió un error inesperado al gestionar las órdenes.';
    }
  }
}

export function isOrdersGatewayError(value: unknown): value is OrdersGatewayError {
  return value instanceof OrdersGatewayError;
}

export function toOrdersGatewayError(
  error: unknown,
  fallbackMessage?: string,
): OrdersGatewayError {
  return OrdersGatewayError.fromUnknown(error, fallbackMessage);
}