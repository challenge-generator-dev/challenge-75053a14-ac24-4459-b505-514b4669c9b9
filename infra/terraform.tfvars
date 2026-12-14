# Valores no sensibles para el ambiente local de desarrollo.
# Las credenciales se obtienen del perfil o de las variables de entorno del AWS CLI;
# nunca se escriben access keys, secret keys ni session tokens en este archivo.

aws_region  = "us-east-1"
environment = "dev"
table_name  = "orders"

common_tags = {
  Project            = "orders-crud"
  Owner              = "platform-engineering"
  CostCenter         = "engineering"
  DataClassification = "internal"
}