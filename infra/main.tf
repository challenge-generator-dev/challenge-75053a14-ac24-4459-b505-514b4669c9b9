# Composición raíz de la infraestructura del servicio de órdenes.
# Aquí no se definen credenciales, cuentas de AWS ni nombres físicos de recursos:
# el módulo reutilizable recibe el nombre base, el ambiente y las etiquetas, y
# construye la tabla de DynamoDB con el contrato orderId como clave de partición.

locals {
  project_slug           = "orders-service"
  supported_environments = ["dev", "qa", "staging", "prod"]

  # Etiquetas corporativas comunes. Las claves Name, Environment, ManagedBy y
  # Module son reservadas por el módulo, por lo que no se declaran en este mapa.
  base_tags = {
    Project    = local.project_slug
    Owner      = "orders-platform-team"
    CostCenter = "engineering"
    Repository = "orders-service"
  }

  # common_tags permite que cada ambiente agregue o sobrescriba etiquetas de
  # clasificación sin modificar el módulo. El resultado se pasa completo al
  # recurso para mantener trazabilidad de costos y propiedad.
  effective_tags = merge(local.base_tags, var.common_tags)
}

check "environment_is_supported" {
  assert {
    condition     = contains(local.supported_environments, var.environment)
    error_message = "El ambiente '${var.environment}' no está soportado. Use uno de estos valores: dev, qa, staging o prod."
  }
}

check "reserved_tag_keys_are_not_overridden" {
  assert {
    condition = length(setintersection(
      keys(var.common_tags),
      ["Name", "Environment", "ManagedBy", "Module"]
    )) == 0
    error_message = "common_tags no puede contener las claves reservadas Name, Environment, ManagedBy o Module; esas etiquetas las administra el módulo orders-table."
  }
}

module "orders_table" {
  source = "./modules/orders-table"

  table_name  = var.table_name
  environment = var.environment
  tags        = local.effective_tags
}