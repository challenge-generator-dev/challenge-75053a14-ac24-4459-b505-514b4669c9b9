output "table_name" {
  description = "Nombre físico de la tabla creada. El servidor debe recibirlo como configuración para dirigir las operaciones CRUD al recurso del ambiente desplegado."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN completo de la tabla de órdenes. Se utiliza para construir políticas IAM de mínimo privilegio sin recurrir a comodines sobre todas las tablas de la cuenta."
  value       = aws_dynamodb_table.orders.arn
}

output "table_id" {
  description = "Identificador que DynamoDB asigna a la tabla. Resulta útil para validaciones posteriores al despliegue, diagnósticos y composición con otros módulos."
  value       = aws_dynamodb_table.orders.id
}

output "table_hash_key" {
  description = "Nombre del atributo utilizado como clave de partición. Permite verificar que el contrato de persistencia conserva orderId como identificador de cada orden."
  value       = aws_dynamodb_table.orders.hash_key
}

output "table_billing_mode" {
  description = "Modo de facturación efectivo de la tabla. Debe ser PAY_PER_REQUEST para evitar aprovisionamiento manual de capacidad en los ambientes del reto."
  value       = aws_dynamodb_table.orders.billing_mode
}