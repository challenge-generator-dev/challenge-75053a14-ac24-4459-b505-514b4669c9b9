import {
  hasExpectedOrdersAttributeDefinitions,
  hasExpectedOrdersKeySchema,
  TableDescription,
} from './table-description';

export type TableReadinessStatus =
  | 'READY'
  | 'NOT_FOUND'
  | 'NOT_ACTIVE'
  | 'INVALID_SCHEMA'
  | 'UNKNOWN';

export type TableIssueSeverity = 'warning' | 'error';

export const TABLE_ISSUE_CODES = {
  TABLE_NOT_FOUND: 'TABLE_NOT_FOUND',
  TABLE_NOT_ACTIVE: 'TABLE_NOT_ACTIVE',
  INVALID_KEY_SCHEMA: 'INVALID_KEY_SCHEMA',
  INVALID_ATTRIBUTE_DEFINITION: 'INVALID_ATTRIBUTE_DEFINITION',
} as const;

export interface TableIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: TableIssueSeverity;
}

export interface TableReadiness {
  readonly tableName: string;
  readonly ready: boolean;
  readonly status: TableReadinessStatus;
  readonly tableStatus?: string;
  readonly issues: TableIssue[];
  readonly checkedAt: string;
}

/**
 * Evalua la disponibilidad sin lanzar excepciones: una tabla ausente o en
 * creacion es un estado esperado durante el arranque y se reporta como issue.
 */
export function evaluateTableReadiness(
  tableName: string,
  description: TableDescription | undefined,
  checkedAt: string = new Date().toISOString(),
): TableReadiness {
  if (!description) {
    return {
      tableName,
      ready: false,
      status: 'NOT_FOUND',
      issues: [
        {
          code: TABLE_ISSUE_CODES.TABLE_NOT_FOUND,
          message: 'The orders table does not exist yet',
          severity: 'error',
        },
      ],
      checkedAt,
    };
  }

  const issues: TableIssue[] = [];

  if (description.tableStatus !== 'ACTIVE') {
    issues.push({
      code: TABLE_ISSUE_CODES.TABLE_NOT_ACTIVE,
      message: 'The orders table is not active',
      severity: 'error',
    });
  }
  if (!hasExpectedOrdersKeySchema(description)) {
    issues.push({
      code: TABLE_ISSUE_CODES.INVALID_KEY_SCHEMA,
      message: 'The orders table must use orderId as HASH key',
      severity: 'error',
    });
  }
  if (!hasExpectedOrdersAttributeDefinitions(description)) {
    issues.push({
      code: TABLE_ISSUE_CODES.INVALID_ATTRIBUTE_DEFINITION,
      message: 'The orders table must define orderId as a string attribute',
      severity: 'error',
    });
  }

  const ready =
    description.tableStatus === 'ACTIVE' &&
    issues.every((issue) => issue.severity !== 'error');

  let status: TableReadinessStatus = 'READY';
  if (!ready) {
    status =
      description.tableStatus !== 'ACTIVE' ? 'NOT_ACTIVE' : 'INVALID_SCHEMA';
  }

  return {
    tableName,
    ready,
    status,
    tableStatus: description.tableStatus,
    issues,
    checkedAt,
  };
}

export function hasBlockingTableIssues(readiness: TableReadiness): boolean {
  return readiness.issues.some((issue) => issue.severity === 'error');
}