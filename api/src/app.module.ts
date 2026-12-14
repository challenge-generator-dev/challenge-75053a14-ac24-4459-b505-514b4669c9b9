// Módulo raíz de la aplicación: compone la configuración, el adaptador de
// DynamoDB y el adaptador HTTP. Las conexiones y la verificación de la tabla
// se hacen al primer uso y en segundo plano; el arranque nunca depende de ellas.

import { DynamoDbDocumentClient, getDynamoDbDocumentClient } from './config/dynamodb';
import { loadEnvironment } from './config/environment';
import { DynamoOrderRepository } from './adapters/outbound/dynamodb/dynamo-order-repository';
import { OrdersTableVerifier } from './adapters/outbound/dynamodb/orders-table-verifier';
import { OrdersHttpApi } from './adapters/inbound/http/orders-http-handlers';
import { UuidIdGenerator } from './adapters/outbound/id/uuid-id-generator';
import { OrdersService } from './application/orders.service';
import type { HttpRouter } from './application/ports/http-router';
import type { OrdersUseCase } from './application/ports/orders-use-case';

export interface AppModule {
  readonly useCase: OrdersUseCase;
  readonly httpApi: OrdersHttpApi;
  registerRoutes(router: HttpRouter): void;
  verifyTableInBackground(): void;
}

function logBackgroundFailure(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[${context}] ${message}`);
}

export function createAppModule(): AppModule {
  const environment = loadEnvironment();
  const documentClient: DynamoDbDocumentClient = getDynamoDbDocumentClient();
  const tableName = environment.ordersTableName;

  const repository = new DynamoOrderRepository(documentClient, tableName);
  const idGenerator = new UuidIdGenerator();
  const useCase: OrdersUseCase = new OrdersService(repository, idGenerator);
  const httpApi = new OrdersHttpApi(useCase);

  const verifier = new OrdersTableVerifier(documentClient as any, tableName);

  return {
    useCase,
    httpApi,
    registerRoutes(router: HttpRouter): void {
      httpApi.register(router);
    },
    verifyTableInBackground(): void {
      verifier
        .verify()
        .then((readiness) => {
          if (!readiness.ready) {
            console.warn(
              `[orders-table] La tabla ${tableName} no está lista: ${readiness.status}`,
            );
          }
        })
        .catch((error: unknown) => logBackgroundFailure('orders-table', error));
    },
  };
}