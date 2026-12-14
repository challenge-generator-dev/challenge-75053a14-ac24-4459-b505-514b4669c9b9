import { config as loadDotenv } from 'dotenv';

/**
 * Configuracion no secreta del servidor. Los valores por defecto permiten
 * arrancar en local sin archivos .env; las credenciales AWS nunca se leen aqui.
 */
export interface Environment {
  readonly nodeEnv: string;
  readonly port: number;
  readonly logLevel: string;
  readonly awsRegion: string;
  readonly dynamoDbTableName: string;
  readonly ordersTableName: string;
  readonly dynamoDbEndpoint?: string;
  readonly isLocalDynamoDb: boolean;
}

export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';

let cachedEnvironment: Environment | undefined;

function normalizeOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function parsePort(rawValue: string | undefined): number {
  if (!rawValue) {
    return DEFAULT_HTTP_PORT;
  }
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    return DEFAULT_HTTP_PORT;
  }
  return parsed;
}

/**
 * Lee el entorno una sola vez y normaliza los valores invalidos hacia el
 * default local. No lanza errores por variables ausentes: el proceso HTTP
 * debe quedar escuchando aunque DynamoDB todavia no este disponible.
 */
export function loadEnvironment(): Environment {
  if (cachedEnvironment) {
    return cachedEnvironment;
  }

  loadDotenv();

  const dynamoDbEndpoint = normalizeOptional(process.env.DYNAMODB_ENDPOINT);
  const tableName =
    normalizeOptional(process.env.DYNAMODB_TABLE_NAME) ??
    normalizeOptional(process.env.ORDERS_TABLE_NAME) ??
    DEFAULT_ORDERS_TABLE_NAME;

  cachedEnvironment = {
    nodeEnv: normalizeOptional(process.env.NODE_ENV) ?? 'development',
    port: parsePort(process.env.PORT),
    logLevel: normalizeOptional(process.env.LOG_LEVEL) ?? 'info',
    awsRegion:
      normalizeOptional(process.env.AWS_REGION) ??
      normalizeOptional(process.env.AWS_DEFAULT_REGION) ??
      DEFAULT_AWS_REGION,
    dynamoDbTableName: tableName,
    ordersTableName: tableName,
    dynamoDbEndpoint,
    isLocalDynamoDb: dynamoDbEndpoint !== undefined,
  };

  return cachedEnvironment;
}

/** Util para pruebas que modifican process.env entre casos. */
export function resetEnvironmentCache(): void {
  cachedEnvironment = undefined;
}

export const environment: Environment = loadEnvironment();