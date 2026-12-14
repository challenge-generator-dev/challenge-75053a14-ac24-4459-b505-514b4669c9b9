// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DescribeTableCommand,
  ResourceNotFoundException,
  type DescribeTableCommandOutput,
  type DynamoDBClient,
  type Table,
} from '@aws-sdk/client-dynamodb';
import { TableNotReadyError } from '../../../application/errors/application-errors';
import type {
  TableAttributeDefinition,
  TableDescription,
  TableKeySchemaElement,
} from '../../../application/models/table-description';
import type {
  TableIssue,
  TableReadiness,
  TableReadinessStatus,
} from '../../../application/models/table-readiness';

export type DynamoDbClient = Pick<DynamoDBClient, 'send'>;

export interface OrdersTableExpectedSchema {
  readonly keySchema: TableKeySchemaElement[];
  readonly attributeDefinitions: TableAttributeDefinition[];
}

export interface OrdersTableFoundSchema {
  readonly keySchema: TableKeySchemaElement[];
  readonly attributeDefinitions: TableAttributeDefinition[];
}

export interface OrdersTableIssue extends TableIssue {
  readonly expected?: unknown;
  readonly found?: unknown;
  readonly cause?: unknown;
}

export interface OrdersTableReadiness extends TableReadiness {
  readonly issues: OrdersTableIssue[];
  readonly expectedSchema?: OrdersTableExpectedSchema;
  readonly foundSchema?: OrdersTableFoundSchema;
  readonly cause?: unknown;
}

export class OrdersTableVerifier {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly tableName: string,
  ) {}

  async verify(): Promise<TableReadiness> {
    throw new Error('TODO(reto): verify');
  }

  assertCompatible(description: TableDescription): void {
    throw new Error('TODO(reto): assertCompatible');
  }

  private evaluateDescription(description: TableDescription): OrdersTableReadiness {
    throw new Error('TODO(reto): evaluateDescription');
  }

  private resolveStatus(
    ready: boolean,
    tableStatus: string,
  ): TableReadinessStatus {
    throw new Error('TODO(reto): resolveStatus');
  }

  private expectedSchema(): OrdersTableExpectedSchema {
    throw new Error('TODO(reto): expectedSchema');
  }

  private foundSchema(description: TableDescription): OrdersTableFoundSchema {
    throw new Error('TODO(reto): foundSchema');
  }

  private toTableDescription(table: Table): TableDescription {
    throw new Error('TODO(reto): toTableDescription');
  }

  private missingReadiness(cause?: unknown): OrdersTableReadiness {
    throw new Error('TODO(reto): missingReadiness');
  }

  private unavailableReadiness(cause: unknown): OrdersTableReadiness {
    throw new Error('TODO(reto): unavailableReadiness');
  }

  private isResourceNotFoundError(error: unknown): boolean {
    throw new Error('TODO(reto): isResourceNotFoundError');
  }

  private createTableNotReadyError(readiness: OrdersTableReadiness): Error {
    throw new Error('TODO(reto): createTableNotReadyError');
  }
}