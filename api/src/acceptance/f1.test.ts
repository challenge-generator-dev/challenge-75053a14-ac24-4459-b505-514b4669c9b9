import {
  DescribeTableCommand,
  ResourceNotFoundException,
  type DescribeTableCommandOutput,
  type Table,
} from '@aws-sdk/client-dynamodb';
import { describe, expect, it } from 'vitest';
import { TableNotReadyError } from '../application/errors/application-errors';
import type { TableDescription } from '../application/models/table-description';
import {
  OrdersTableVerifier,
  type DynamoDbClient,
  type OrdersTableReadiness,
} from '../adapters/outbound/dynamodb/orders-table-verifier';

type DescribeResponder = (
  command: DescribeTableCommand,
) => Promise<DescribeTableCommandOutput>;

class FakeDynamoDbClient {
  readonly commands: DescribeTableCommand[] = [];

  constructor(private readonly responder: DescribeResponder) {}

  async send(command: DescribeTableCommand): Promise<DescribeTableCommandOutput> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function asVerifierClient(client: FakeDynamoDbClient): DynamoDbClient {
  return client as unknown as DynamoDbClient;
}

function tableOutput(table: Table): DescribeTableCommandOutput {
  return { $metadata: {}, Table: table };
}

function compatibleActiveTable(overrides: Partial<Table> = {}): Table {
  return {
    TableName: 'orders',
    TableStatus: 'ACTIVE',
    KeySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'orderId', AttributeType: 'S' }],
    ...overrides,
  };
}

describe('OrdersTableVerifier', () => {
  it('Reconoce una tabla activa y compatible', async () => {
    const client = new FakeDynamoDbClient(async () =>
      tableOutput(compatibleActiveTable()),
    );
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();

    expect(readiness.ready).toBe(true);
    expect(readiness.status).toBe('ready');
    expect(readiness.tableName).toBe('orders');
    expect(readiness.tableStatus).toBe('ACTIVE');
    expect(readiness.issues).toEqual([]);
    expect(client.commands).toHaveLength(1);
    expect(client.commands[0]).toBeInstanceOf(DescribeTableCommand);
    expect(client.commands[0]?.input).toEqual({ TableName: 'orders' });
  });

  it('Informa una tabla ausente sin intentar crearla', async () => {
    const client = new FakeDynamoDbClient(async () => {
      throw new ResourceNotFoundException({
        message: 'Requested resource not found',
        $metadata: {},
      });
    });
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('missing');
    expect(readiness.issues[0]?.code).toBe('TABLE_NOT_FOUND');
    expect(client.commands).toHaveLength(1);
    expect(client.commands[0]).toBeInstanceOf(DescribeTableCommand);
  });

  it('Rechaza un esquema de claves incompatible', async () => {
    const foundKeySchema = [{ AttributeName: 'id', KeyType: 'HASH' }];
    const foundAttributeDefinitions = [{ AttributeName: 'id', AttributeType: 'S' }];
    const client = new FakeDynamoDbClient(async () =>
      tableOutput(
        compatibleActiveTable({
          KeySchema: foundKeySchema,
          AttributeDefinitions: foundAttributeDefinitions,
        }),
      ),
    );
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();
    const detailed = readiness as OrdersTableReadiness;

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('incompatible');
    expect(
      readiness.issues.some((issue) => issue.code === 'TABLE_KEY_SCHEMA_MISMATCH'),
    ).toBe(true);
    expect(detailed.expectedSchema).toEqual({
      keySchema: [{ attributeName: 'orderId', keyType: 'HASH' }],
      attributeDefinitions: [{ attributeName: 'orderId', attributeType: 'S' }],
    });
    expect(detailed.foundSchema).toEqual({
      keySchema: [{ attributeName: 'id', keyType: 'HASH' }],
      attributeDefinitions: [{ attributeName: 'id', attributeType: 'S' }],
    });
    expect(
      client.commands.every((command) => command instanceof DescribeTableCommand),
    ).toBe(true);

    const incompatibleDescription: TableDescription = {
      tableName: 'orders',
      tableStatus: 'ACTIVE',
      keySchema: [{ attributeName: 'id', keyType: 'HASH' }],
      attributeDefinitions: [{ attributeName: 'id', attributeType: 'S' }],
    };
    expect(() => verifier.assertCompatible(incompatibleDescription)).toThrow(
      TableNotReadyError,
    );
  });

  it('No da por lista una tabla que aun no esta activa', async () => {
    const client = new FakeDynamoDbClient(async () =>
      tableOutput(compatibleActiveTable({ TableStatus: 'CREATING' })),
    );
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('unavailable');
    expect(readiness.tableStatus).toBe('CREATING');
    expect(
      readiness.issues.some((issue) => issue.code === 'TABLE_NOT_ACTIVE'),
    ).toBe(true);
  });

  it('Traduce una falla del cliente en verificacion no disponible', async () => {
    const cause = new Error('connect ECONNREFUSED 127.0.0.1:8000');
    cause.name = 'NetworkingError';
    const client = new FakeDynamoDbClient(async () => {
      throw cause;
    });
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();
    const detailed = readiness as OrdersTableReadiness;

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('unavailable');
    expect(detailed.cause).toBe(cause);
    expect(detailed.issues[0]?.code).toBe('TABLE_VERIFICATION_UNAVAILABLE');
    expect(detailed.issues[0]?.cause).toBe(cause);
    expect(client.commands).toHaveLength(1);
  });
});