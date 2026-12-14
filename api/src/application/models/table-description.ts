export const ORDERS_PARTITION_KEY = 'orderId';
export const ORDERS_PARTITION_KEY_TYPE = 'S';

export interface TableKeySchemaElement {
  readonly attributeName: string;
  readonly keyType: string;
}

export interface TableAttributeDefinition {
  readonly attributeName: string;
  readonly attributeType: string;
}

/**
 * Vista reducida de DescribeTable que el nucleo necesita para decidir si la
 * tabla puede usarse. El adaptador traduce el SDK a esta forma estable.
 */
export interface TableDescription {
  readonly tableName: string;
  readonly tableStatus: string;
  readonly keySchema: TableKeySchemaElement[];
  readonly attributeDefinitions: TableAttributeDefinition[];
  readonly billingMode?: string;
  readonly tableArn?: string;
  readonly itemCount?: number;
  readonly createdAt?: string;
}

/** Forma esperada de la tabla de ordenes, util para verificacion y pruebas. */
export function buildExpectedOrdersTableDescription(
  tableName: string,
): TableDescription {
  return {
    tableName,
    tableStatus: 'ACTIVE',
    billingMode: 'PAY_PER_REQUEST',
    keySchema: [
      {
        attributeName: ORDERS_PARTITION_KEY,
        keyType: 'HASH',
      },
    ],
    attributeDefinitions: [
      {
        attributeName: ORDERS_PARTITION_KEY,
        attributeType: ORDERS_PARTITION_KEY_TYPE,
      },
    ],
  };
}

export function hasExpectedOrdersKeySchema(
  description: TableDescription,
): boolean {
  return description.keySchema.some(
    (element) =>
      element.attributeName === ORDERS_PARTITION_KEY &&
      element.keyType === 'HASH',
  );
}

export function hasExpectedOrdersAttributeDefinitions(
  description: TableDescription,
): boolean {
  return description.attributeDefinitions.some(
    (attribute) =>
      attribute.attributeName === ORDERS_PARTITION_KEY &&
      attribute.attributeType === ORDERS_PARTITION_KEY_TYPE,
  );
}