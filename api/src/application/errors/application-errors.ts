// Errores de aplicación: traducen fallas internas a códigos estables que el
// adaptador HTTP puede convertir en respuestas sin filtrar detalles internos.

export interface ApplicationErrorOptions {
  readonly code?: string;
  readonly message?: string;
  readonly statusCode?: number;
  readonly status?: number;
  readonly details?: Record<string, unknown>;
  readonly cause?: unknown;
  readonly expose?: boolean;
  readonly field?: string;
  readonly orderId?: string;
  readonly tableName?: string;
  readonly readiness?: unknown;
}

export interface ErrorResponse {
  readonly code: string;
  readonly message: string;
}

interface ErrorDefaults {
  readonly code: string;
  readonly message: string;
  readonly statusCode: number;
  readonly expose: boolean;
}

interface InspectedArguments {
  readonly options: ApplicationErrorOptions;
  readonly strings: string[];
  readonly positionalStatus?: number;
  readonly positionalDetails?: Record<string, unknown>;
  readonly errorMessage?: string;
  readonly rawObjects: Record<string, unknown>[];
}

interface NormalizedError {
  readonly code: string;
  readonly message: string;
  readonly statusCode: number;
  readonly details?: Record<string, unknown>;
  readonly cause?: unknown;
  readonly expose: boolean;
  readonly field?: string;
  readonly orderId?: string;
  readonly tableName?: string;
  readonly readiness?: unknown;
}

const APPLICATION_DEFAULTS: ErrorDefaults = {
  code: 'APPLICATION_ERROR',
  message: 'An unexpected application error occurred.',
  statusCode: 500,
  expose: false,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHttpStatusCode(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599;
}

function looksLikeErrorCode(value: string): boolean {
  return /^[A-Z][A-Z0-9_]{2,}$/.test(value);
}

function looksLikeFieldName(value: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_.\[\]-]{0,63}$/.test(value) && !/\s/.test(value);
}

function mergeDetails(
  current?: Record<string, unknown>,
  incoming?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  if (!current) {
    return incoming;
  }
  if (!incoming) {
    return current;
  }
  return { ...current, ...incoming };
}

function detailsWith(
  base: Record<string, unknown> | undefined,
  extra: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const defined = Object.fromEntries(
    Object.entries(extra).filter(([, value]) => value !== undefined),
  );
  return mergeDetails(base, Object.keys(defined).length > 0 ? defined : undefined);
}

function readOptions(record: Record<string, unknown>): ApplicationErrorOptions {
  const reserved = new Set([
    'code',
    'message',
    'statusCode',
    'status',
    'details',
    'cause',
    'expose',
    'field',
    'orderId',
    'tableName',
    'readiness',
  ]);
  const extras: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(record)) {
    if (!reserved.has(key) && value !== undefined) {
      extras[key] = value;
    }
  }

  const explicitDetails = isRecord(record.details) ? record.details : undefined;
  const details = explicitDetails ?? (Object.keys(extras).length > 0 ? extras : undefined);

  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
    statusCode: isHttpStatusCode(record.statusCode) ? record.statusCode : undefined,
    status: isHttpStatusCode(record.status) ? record.status : undefined,
    details,
    cause: record.cause,
    expose: typeof record.expose === 'boolean' ? record.expose : undefined,
    field: typeof record.field === 'string' ? record.field : undefined,
    orderId: typeof record.orderId === 'string' ? record.orderId : undefined,
    tableName: typeof record.tableName === 'string' ? record.tableName : undefined,
    readiness: record.readiness,
  };
}

function mergeOptions(
  current: ApplicationErrorOptions,
  incoming: ApplicationErrorOptions,
): ApplicationErrorOptions {
  return {
    code: incoming.code ?? current.code,
    message: incoming.message ?? current.message,
    statusCode: incoming.statusCode ?? current.statusCode,
    status: incoming.status ?? current.status,
    details: mergeDetails(current.details, incoming.details),
    cause: incoming.cause !== undefined ? incoming.cause : current.cause,
    expose: incoming.expose ?? current.expose,
    field: incoming.field ?? current.field,
    orderId: incoming.orderId ?? current.orderId,
    tableName: incoming.tableName ?? current.tableName,
    readiness: incoming.readiness ?? current.readiness,
  };
}

function inspectArguments(args: unknown[]): InspectedArguments {
  let options: ApplicationErrorOptions = {};
  let positionalStatus: number | undefined;
  let positionalDetails: Record<string, unknown> | undefined;
  let errorMessage: string | undefined;
  const strings: string[] = [];
  const rawObjects: Record<string, unknown>[] = [];

  for (const argument of args) {
    if (typeof argument === 'string') {
      strings.push(argument);
      continue;
    }

    if (typeof argument === 'number') {
      if (isHttpStatusCode(argument)) {
        positionalStatus = argument;
      }
      continue;
    }

    if (argument instanceof Error) {
      errorMessage ??= argument.message;
      if (options.cause === undefined) {
        options = mergeOptions(options, { cause: argument });
      }
      continue;
    }

    if (isRecord(argument)) {
      rawObjects.push(argument);
      options = mergeOptions(options, readOptions(argument));
      continue;
    }

    if (argument !== undefined && argument !== null) {
      positionalDetails = mergeDetails(positionalDetails, { value: argument });
      if (options.cause === undefined) {
        options = mergeOptions(options, { cause: argument });
      }
    }
  }

  return {
    options,
    strings,
    positionalStatus,
    positionalDetails,
    errorMessage,
    rawObjects,
  };
}

function inferStatusCode(code: string): number | undefined {
  const normalized = code.toUpperCase();

  if (normalized.includes('VALIDATION') || normalized.includes('INVALID')) {
    return 400;
  }
  if (normalized.includes('UNAUTHORIZED')) {
    return 401;
  }
  if (normalized.includes('FORBIDDEN')) {
    return 403;
  }
  if (normalized.includes('NOT_FOUND') || normalized.endsWith('_MISSING')) {
    return 404;
  }
  if (
    normalized.includes('ALREADY_EXISTS') ||
    normalized.includes('CONFLICT') ||
    normalized.includes('DUPLICATE')
  ) {
    return 409;
  }
  if (normalized.includes('UNAVAILABLE') || normalized.includes('NOT_READY')) {
    return 503;
  }
  return undefined;
}

function normalizeErrorArguments(args: unknown[]): NormalizedError {
  const input = inspectArguments(args);
  let code = input.options.code;
  let message = input.options.message;

  if (input.strings.length === 1) {
    const only = input.strings[0];
    if (code === undefined && looksLikeErrorCode(only)) {
      code = only;
    } else {
      message ??= only;
    }
  } else if (input.strings.length >= 2) {
    const [first, second] = input.strings;
    if (looksLikeErrorCode(first) && !looksLikeErrorCode(second)) {
      code ??= first;
      message ??= second;
    } else if (!looksLikeErrorCode(first) && looksLikeErrorCode(second)) {
      message ??= first;
      code ??= second;
    } else {
      code ??= first;
      message ??= second;
    }
  }

  code ??= APPLICATION_DEFAULTS.code;
  message ??= input.errorMessage ?? APPLICATION_DEFAULTS.message;

  const statusCode =
    input.options.statusCode ??
    input.options.status ??
    input.positionalStatus ??
    inferStatusCode(code) ??
    APPLICATION_DEFAULTS.statusCode;

  return {
    code,
    message,
    statusCode,
    details: mergeDetails(input.options.details, input.positionalDetails),
    cause: input.options.cause,
    expose: input.options.expose ?? APPLICATION_DEFAULTS.expose,
    field: input.options.field,
    orderId: input.options.orderId,
    tableName: input.options.tableName,
    readiness: input.options.readiness,
  };
}

export class ApplicationError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details?: Record<string, unknown>;
  readonly expose: boolean;
  readonly field?: string;
  readonly orderId?: string;
  readonly tableName?: string;
  readonly readiness?: unknown;

  constructor(...args: unknown[]) {
    const normalized = normalizeErrorArguments(args);
    super(normalized.message, normalized.cause !== undefined ? { cause: normalized.cause } : undefined);
    this.name = new.target.name;
    this.code = normalized.code;
    this.statusCode = normalized.statusCode;
    this.details = normalized.details;
    this.expose = normalized.expose;
    this.field = normalized.field;
    this.orderId = normalized.orderId;
    this.tableName = normalized.tableName;
    this.readiness = normalized.readiness;
  }

  toResponse(): ErrorResponse {
    return {
      code: this.code,
      message: this.expose ? this.message : APPLICATION_DEFAULTS.message,
    };
  }
}

export class ValidationError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let field = input.options.field;
    let message = input.options.message;

    if (input.strings.length === 1) {
      const only = input.strings[0];
      if (field === undefined && looksLikeFieldName(only) && !message) {
        field = only;
      } else {
        message ??= only;
      }
    } else if (input.strings.length >= 2) {
      const [first, second] = input.strings;
      if (looksLikeFieldName(first) && !first.includes(' ')) {
        field ??= first;
        message ??= second;
      } else {
        message ??= first;
        field ??= second;
      }
    }

    message ??=
      field !== undefined
        ? `The field ${field} is invalid.`
        : 'The request contains invalid data.';

    const statusCode =
      input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 400;
    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { field },
    );

    super(message, {
      code: input.options.code ?? 'VALIDATION_ERROR',
      statusCode,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      field,
    });
  }
}

export class InvalidOrderError extends ValidationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let field = input.options.field;
    let orderId = input.options.orderId;
    let message = input.options.message;

    if (input.strings.length === 1 && !message) {
      message = input.strings[0];
    } else if (input.strings.length >= 2) {
      message ??= input.strings[0];
      field ??= input.strings[1];
    }

    message ??=
      orderId !== undefined
        ? `Order ${orderId} contains invalid data.`
        : 'The order contains invalid data.';

    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { field, orderId },
    );

    super(message, {
      code: input.options.code ?? 'INVALID_ORDER',
      statusCode: input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 400,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      field,
      orderId,
    });
  }
}

export class OrderNotFoundError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let orderId = input.options.orderId;
    let message = input.options.message;
    let code = input.options.code ?? 'ORDER_NOT_FOUND';

    if (input.strings.length === 1) {
      const only = input.strings[0];
      if (looksLikeErrorCode(only) && input.options.code === undefined) {
        code = only;
      } else {
        orderId ??= only;
      }
    } else if (input.strings.length >= 2) {
      const [first, second] = input.strings;

      if (looksLikeErrorCode(first) && !looksLikeErrorCode(second)) {
        code = first;
        message ??= second;
      } else if (first.includes(' ') && !second.includes(' ')) {
        message ??= first;
        orderId ??= second;
      } else {
        orderId ??= first;
        message ??= second;
      }
    }

    message ??=
      orderId !== undefined
        ? `Order ${orderId} was not found.`
        : 'The requested order was not found.';

    const statusCode =
      input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 404;
    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { orderId },
    );

    super(message, {
      code,
      statusCode,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      orderId,
    });
  }
}

export class TableNotAvailableError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let tableName = input.options.tableName;
    let message = input.options.message;
    let code = input.options.code ?? 'TABLE_NOT_AVAILABLE';
    let readiness = input.options.readiness;

    for (const raw of input.rawObjects) {
      if (
        readiness === undefined &&
        ('ready' in raw || 'issues' in raw || 'tableStatus' in raw)
      ) {
        readiness = raw;
      }
    }

    if (input.strings.length === 1 && !message) {
      const only = input.strings[0];
      if (looksLikeErrorCode(only) && input.options.code === undefined) {
        code = only;
      } else {
        tableName ??= only;
      }
    } else if (input.strings.length >= 2) {
      const [first, second] = input.strings;

      if (looksLikeErrorCode(first) && !looksLikeErrorCode(second)) {
        code = first;
        message ??= second;
      } else if (first.includes(' ') && !second.includes(' ')) {
        message ??= first;
        tableName ??= second;
      } else {
        tableName ??= first;
        message ??= second;
      }
    }

    message ??=
      tableName !== undefined
        ? `The DynamoDB table ${tableName} is not available or is not compatible with the orders schema.`
        : 'The orders table is not available or is not compatible with the expected schema.';

    const statusCode =
      input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 503;
    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { tableName },
    );

    super(message, {
      code,
      statusCode,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? false,
      tableName,
      readiness,
    });
  }
}

export class OrderAlreadyExistsError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let orderId = input.options.orderId;
    let message = input.options.message;

    if (input.strings.length === 1 && !message) {
      orderId ??= input.strings[0];
    } else if (input.strings.length >= 2) {
      orderId ??= input.strings[0];
      message ??= input.strings[1];
    }

    message ??=
      orderId !== undefined
        ? `Order ${orderId} already exists.`
        : 'An order with the same identifier already exists.';

    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { orderId },
    );

    super(message, {
      code: input.options.code ?? 'ORDER_ALREADY_EXISTS',
      statusCode: input.options.statusCode ?? input.options.status ?? 409,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      orderId,
    });
  }
}

export {
  ApplicationError as RepositoryError,
  OrderAlreadyExistsError as OrderConflictError,
  OrderNotFoundError as OrderNotFound,
  TableNotAvailableError as TableNotAvailable,
  TableNotAvailableError as TableNotReadyError,
};

export function isApplicationError(error: unknown): error is ApplicationError {
  return error instanceof ApplicationError;
}