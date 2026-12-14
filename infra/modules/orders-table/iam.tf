/*
 * Política de referencia para el rol de ejecución de la API de órdenes.
 *
 * Permanece comentada porque el ciclo de vida del rol pertenece al stack del
 * runtime, no al módulo que administra la tabla. Al adoptarla, habilite el
 * bloque y adjunte la política resultante únicamente al rol de ejecución.
 * Así se evita compartir credenciales administrativas o conceder acceso a
 * otras tablas de la cuenta.
 *
 * Los permisos cubren el contrato CRUD por orderId: lectura con GetItem,
 * creación o reemplazo con PutItem, actualización con UpdateItem y borrado
 * con DeleteItem. DescribeTable permite validar el estado del recurso durante
 * el arranque. No se incluyen Scan, Query, Streams, backups ni comodines.
 */

/*
data "aws_iam_policy_document" "orders_runtime" {
  statement {
    sid       = "DescribeOrdersTable"
    effect    = "Allow"
    actions   = ["dynamodb:DescribeTable"]
    resources = [aws_dynamodb_table.orders.arn]
  }

  statement {
    sid    = "CrudOrdersTableItems"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
    ]

    resources = [aws_dynamodb_table.orders.arn]
  }
}

resource "aws_iam_policy" "orders_runtime" {
  name        = "orders-${var.environment}-runtime-dynamodb"
  description = "Acceso de minimo privilegio de la API de ordenes a su tabla DynamoDB."
  path        = "/"
  policy      = data.aws_iam_policy_document.orders_runtime.json
  tags        = local.table_tags
}

output "orders_runtime_policy_arn" {
  description = "ARN de la politica que debe adjuntarse al rol de ejecucion de la API de ordenes."
  value       = aws_iam_policy.orders_runtime.arn
}
*/