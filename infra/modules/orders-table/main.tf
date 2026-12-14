locals {
  # El ambiente forma parte del nombre para evitar colisiones al desplegar el
  # mismo módulo en cuentas o entornos diferentes.
  table_name = "${var.table_name}-${var.environment}"

  # Las etiquetas obligatorias se aplican después de las personalizadas para
  # conservar la trazabilidad del recurso aunque el consumidor repita una clave.
  table_tags = merge(
    var.tags,
    {
      Name        = local.table_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Module      = "orders-table"
    }
  )
}

resource "aws_dynamodb_table" "orders" {
  name         = local.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "orderId"
  table_class  = "STANDARD"

  # orderId se almacena como cadena y es la clave que utiliza el servidor para
  # localizar cada orden sin depender de índices adicionales.
  attribute {
    name = "orderId"
    type = "S"
  }

  # La recuperación a un punto en el tiempo permite restaurar la tabla ante
  # escrituras o eliminaciones accidentales dentro de la ventana de retención.
  point_in_time_recovery {
    enabled = true
  }

  # El cifrado en reposo se habilita explícitamente. Al no especificar una clave
  # KMS, DynamoDB utiliza la clave administrada por AWS para la cuenta.
  server_side_encryption {
    enabled = true
  }

  # Impide que una operación de Terraform elimine la tabla por accidente.
  deletion_protection_enabled = true

  tags = local.table_tags

  lifecycle {
    precondition {
      condition     = length(local.table_name) <= 255
      error_message = "El nombre compuesto de la tabla no puede superar los 255 caracteres permitidos por DynamoDB."
    }
  }
}