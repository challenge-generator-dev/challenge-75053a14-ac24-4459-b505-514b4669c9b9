import {
  DynamoDBClient,
  DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Environment, loadEnvironment } from './environment';

/**
 * Alias de dominio para el cliente documental que usan los adaptadores de salida.
 */
export type DynamoDbDocumentClient = DynamoDBDocumentClient;

/**
 * Construye el cliente de bajo nivel. El constructor no abre conexiones, por
 * lo que crearlo durante el arranque no acopla la API a la disponibilidad de
 * DynamoDB. Solo un endpoint explicito activa el modo de desarrollo local.
 */
export function createDynamoDbClient(
  environmentConfig: Environment = loadEnvironment(),
): DynamoDBClient {
  const clientConfig: DynamoDBClientConfig = {
    region: environmentConfig.awsRegion,
  };

  if (environmentConfig.dynamoDbEndpoint) {
    clientConfig.endpoint = environmentConfig.dynamoDbEndpoint;
    clientConfig.credentials = {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'local',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'local',
    };
  }

  return new DynamoDBClient(clientConfig);
}

/**
 * El DocumentClient traduce entre objetos TypeScript y atributos de DynamoDB.
 * removeUndefinedValues evita enviar atributos vacios al serializar ordenes.
 */
export function createDynamoDbDocumentClient(
  client: DynamoDBClient = createDynamoDbClient(),
): DynamoDbDocumentClient {
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: false,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });
}

export const dynamoDbClient: DynamoDBClient = createDynamoDbClient();

export const dynamoDbDocumentClient: DynamoDbDocumentClient =
  createDynamoDbDocumentClient(dynamoDbClient);

export function getDynamoDbDocumentClient(): DynamoDbDocumentClient {
  return dynamoDbDocumentClient;
}

export function getOrdersTableName(): string {
  return loadEnvironment().dynamoDbTableName;
}