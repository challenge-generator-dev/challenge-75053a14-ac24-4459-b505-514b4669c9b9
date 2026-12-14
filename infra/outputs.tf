# Salidas de la composición raíz. Estos valores alimentan la configuración del
# componente api y evitan copiar nombres o ARN manualmente entre ambientes.
# La política IAM del runtime no se expone desde el módulo orders-table, por lo
# que este archivo no la re-exporta.

output "orders_table_name" {
  description = "Nombre físico de la tabla de órdenes creada por el módulo. Configúrelo como DYNAMODB_TABLE_NAME en el servidor para que las operaciones CRUD apunten al ambiente desplegado."
  value       = module.orders_table.table_name
}

output "orders_table_arn" {
  description = "ARN completo de la tabla de órdenes. Sirve para acotar los permisos IAM del rol de ejecución del servicio a esta tabla y no a otras."
  value       = module.orders_table.table_arn
}

output "orders_table_id" {
  description = "Identificador interno que DynamoDB asigna a la tabla. Es útil para verificaciones posteriores al despliegue y para diagnosticar diferencias entre ambientes."
  value       = module.orders_table.table_id
}

output "api_dynamodb_configuration" {
  description = "Mapa listo para convertir en variables de entorno del componente api: nombre de tabla, ARN, región y ambiente. Mantiene alineados el servidor y la infraestructura versionada."
  value = {
    DYNAMODB_TABLE_NAME = module.orders_table.table_name
    DYNAMODB_TABLE_ARN  = module.orders_table.table_arn
    AWS_REGION          = var.aws_region
    ENVIRONMENT         = var.environment
  }
}

output "orders_table_contract" {
  description = "Contrato observable de la tabla para validar el despliegue: clave de partición y modo de facturación. Debe conservar orderId y PAY_PER_REQUEST para que la API no aprovisione capacidad manualmente."
  value = {
    hash_key     = module.orders_table.table_hash_key
    billing_mode = module.orders_table.table_billing_mode
    table_name   = module.orders_table.table_name
    environment  = var.environment
    project_slug = local.project_slug
  }
}