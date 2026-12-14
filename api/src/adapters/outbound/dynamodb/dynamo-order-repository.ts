import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';

import {
  ApplicationError,
  OrderNotFoundError,
} from '../../../application/errors/application-errors';
import type { OrderRepository } from '../../../application/ports/order-repository';
import type { DynamoDbDocumentClient } from '../../../config/dynamodb';
import { Order } from '../../../domain/order';
import type { OrderSnapshot } from '../../../domain/order';
import type { OrderItemRecord } from './order-item';

export class DynamoOrderRepository implements OrderRepository {
  constructor(
    private readonly client: DynamoDbDocumentClient,
    private readonly tableName: string,
  ) {}

  async create(order: Order): Promise<Order> {
    order.assertValid();
    const item = this.toItem(order);

    try {
      await this.client.send(
        new PutCommand({
          TableName: this.tableName,
          Item: item as unknown as Record<string, unknown>,
          ConditionExpression: 'attribute_not_exists(orderId)',
        }),
      );
      return order;
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        throw this.orderAlreadyExists(order.orderId, error);
      }
      throw this.repositoryUnavailable('create', error);
    }
  }

  async get(orderId: string): Promise<Order> {
    if (!orderId) {
      throw this.orderNotFound(orderId);
    }

    let output: { Item?: unknown };
    try {
      output = (await this.client.send(
        new GetCommand({
          TableName: this.tableName,
          Key: { orderId },
        }),
      )) as { Item?: unknown };
    } catch (error) {
      throw this.repositoryUnavailable('get', error);
    }

    if (!output.Item || typeof output.Item !== 'object') {
      throw this.orderNotFound(orderId);
    }

    try {
      return this.toDomain(output.Item as OrderItemRecord);
    } catch (error) {
      throw this.repositoryUnavailable('get', error);
    }
  }

  async list(): Promise<Order[]> {
    const ordersById = new Map<string, Order>();
    const seenCursors = new Set<string>();
    let exclusiveStartKey: Record<string, unknown> | undefined;

    do {
      let output: { Items?: unknown; LastEvaluatedKey?: unknown };

      try {
        const commandInput: {
          TableName: string;
          ExclusiveStartKey?: Record<string, unknown>;
        } = { TableName: this.tableName };

        if (exclusiveStartKey) {
          commandInput.ExclusiveStartKey = exclusiveStartKey;
        }

        output = (await this.client.send(new ScanCommand(commandInput))) as {
          Items?: unknown;
          LastEvaluatedKey?: unknown;
        };
      } catch (error) {
        throw this.repositoryUnavailable('list', error);
      }

      try {
        const items = Array.isArray(output.Items) ? output.Items : [];
        for (const item of items) {
          const order = this.toDomain(item as OrderItemRecord);
          if (!ordersById.has(order.orderId)) {
            ordersById.set(order.orderId, order);
          }
        }
      } catch (error) {
        throw this.repositoryUnavailable('list', error);
      }

      const nextKey =
        output.LastEvaluatedKey &&
        typeof output.LastEvaluatedKey === 'object' &&
        Object.keys(output.LastEvaluatedKey).length > 0
          ? (output.LastEvaluatedKey as Record<string, unknown>)
          : undefined;

      if (!nextKey) {
        break;
      }

      const cursor = JSON.stringify(nextKey);
      if (seenCursors.has(cursor)) {
        throw this.repositoryUnavailable(
          'list',
          new Error('DynamoDB returned a repeated pagination cursor'),
        );
      }

      seenCursors.add(cursor);
      exclusiveStartKey = nextKey;
    } while (exclusiveStartKey);

    return [...ordersById.values()];
  }

  async update(order: Order): Promise<Order> {
    order.assertValid();
    const snapshot = order.toPrimitives();

    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { orderId: order.orderId },
          UpdateExpression:
            'SET #name = :name, #description = :description, #price = :price, ' +
            '#quantity = :quantity, #status = :status, #lines = :lines, ' +
            '#updatedAt = :updatedAt',
          ConditionExpression: 'attribute_exists(orderId)',
          ExpressionAttributeNames: {
            '#name': 'name',
            '#description': 'description',
            '#price': 'price',
            '#quantity': 'quantity',
            '#status': 'status',
            '#lines': 'lines',
            '#updatedAt': 'updatedAt',
          },
          ExpressionAttributeValues: {
            ':name': snapshot.name,
            ':description': snapshot.description,
            ':price': snapshot.price,
            ':quantity': snapshot.quantity,
            ':status': snapshot.status,
            ':lines': snapshot.lines.map((line) => ({ ...line })),
            ':updatedAt': snapshot.updatedAt,
          },
          ReturnValues: 'ALL_NEW',
        }),
      );
      return order;
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        throw this.orderNotFound(order.orderId);
      }
      throw this.repositoryUnavailable('update', error);
    }
  }

  async remove(orderId: string): Promise<void> {
    if (!orderId) {
      throw this.orderNotFound(orderId);
    }

    try {
      await this.client.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { orderId },
          ConditionExpression: 'attribute_exists(orderId)',
        }),
      );
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        throw this.orderNotFound(orderId);
      }
      throw this.repositoryUnavailable('remove', error);
    }
  }

  private toItem(order: Order): OrderItemRecord {
    const snapshot = order.toPrimitives();
    const record = {
      orderId: snapshot.orderId,
      name: snapshot.name,
      description: snapshot.description,
      price: snapshot.price,
      quantity: snapshot.quantity,
      status: snapshot.status,
      lines: snapshot.lines.map((line) => ({ ...line })),
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
    };

    return record as unknown as OrderItemRecord;
  }

  private toDomain(item: OrderItemRecord): Order {
    const record = item as unknown as OrderSnapshot;

    return Order.create({
      orderId: record.orderId,
      name: record.name,
      description: record.description,
      price: record.price,
      quantity: record.quantity,
      status: record.status,
      lines: (record.lines ?? []).map((line) => ({
        lineId: line.lineId,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    if (!error || typeof error !== 'object') {
      return false;
    }

    const candidate = error as {
      name?: unknown;
      code?: unknown;
      __type?: unknown;
    };

    return [candidate.name, candidate.code, candidate.__type].some(
      (value) =>
        typeof value === 'string' && value.includes('ConditionalCheckFailedException'),
    );
  }

  private orderNotFound(orderId: string): OrderNotFoundError {
    const ErrorConstructor = OrderNotFoundError as unknown as new (
      ...args: any[]
    ) => OrderNotFoundError;
    const error = new ErrorConstructor(orderId);

    return Object.assign(error, {
      orderId,
      code: 'ORDER_NOT_FOUND',
      statusCode: 404,
      status: 404,
      details: { orderId },
    });
  }

  private orderAlreadyExists(orderId: string, cause: unknown): ApplicationError {
    const message = `Order ${orderId} already exists`;
    const ErrorConstructor = ApplicationError as unknown as new (
      ...args: any[]
    ) => ApplicationError;
    const error = new ErrorConstructor('ORDER_ALREADY_EXISTS', message, {
      orderId,
      operation: 'create',
      cause,
    });

    return Object.assign(error, {
      code: 'ORDER_ALREADY_EXISTS',
      message,
      orderId,
      operation: 'create',
      cause,
      details: { orderId },
      statusCode: 409,
      status: 409,
    });
  }

  private repositoryUnavailable(operation: string, cause: unknown): ApplicationError {
    const message = `Order repository is unavailable during ${operation}`;
    const ErrorConstructor = ApplicationError as unknown as new (
      ...args: any[]
    ) => ApplicationError;
    const error = new ErrorConstructor('REPOSITORY_UNAVAILABLE', message, {
      operation,
      cause,
    });

    return Object.assign(error, {
      name: 'RepositoryUnavailable',
      code: 'REPOSITORY_UNAVAILABLE',
      message,
      operation,
      cause,
      details: { operation, cause },
      statusCode: 503,
      status: 503,
    });
  }
}