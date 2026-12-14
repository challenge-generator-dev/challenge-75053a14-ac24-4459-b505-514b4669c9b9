# Configuración del ambiente de desarrollo para la tabla de órdenes.
# Este archivo no contiene credenciales, identificadores de cuenta ni secretos:
# la autenticación se resuelve mediante la cadena estándar del AWS Provider.

# Nombre lógico base de la tabla. El módulo agrega el ambiente al nombre físico
# para evitar colisiones con qa o prod dentro de la misma cuenta y región.
table_name = "orders"

# Ambiente propietario del recurso. Debe coincidir con el directorio desde el
# que se ejecuta el plan y con los recursos de cómputo que consumirán la tabla.
environment = "dev"

# Etiquetas comunes para clasificación, propiedad y control de costos.
# El módulo administra por separado Name, Environment, ManagedBy y Module.
tags = {
  Application        = "orders-management"
  Owner              = "platform-engineering"
  CostCenter         = "CC-1001"
  DataClassification = "internal"
}

# Flujo recomendado desde la raíz del proyecto:
#
# terraform init
# terraform fmt -check
# terraform validate
# terraform plan -var-file="environments/dev/terraform.tfvars"
#
# Revisar el plan antes de aplicar. El apply debe usar exactamente el mismo
# archivo para que los nombres, el ambiente y las etiquetas sean consistentes.