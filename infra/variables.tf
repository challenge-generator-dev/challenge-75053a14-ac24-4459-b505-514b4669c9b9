# Variables de entrada del módulo raíz. No se definen credenciales, account IDs
# ni nombres físicos de recursos: esos datos se resuelven por ambiente.

variable "aws_region" {
  type        = string
  description = "Región AWS objetivo del despliegue. El scaffold fija us-east-1 en providers.tf; este valor documenta y mantiene alineada la configuración del ambiente."
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z0-9-]{2,32}$", var.aws_region))
    error_message = "aws_region debe ser un identificador de región AWS válido, por ejemplo us-east-1."
  }
}

variable "environment" {
  type        = string
  description = "Ambiente de despliegue. Se propaga al módulo de la tabla para componer el nombre físico y las etiquetas del recurso."
  default     = "dev"

  validation {
    condition = (
      length(var.environment) >= 2 &&
      length(var.environment) <= 32 &&
      can(regex("^[a-z0-9-]+$", var.environment))
    )
    error_message = "environment debe tener entre 2 y 32 caracteres y solo puede contener letras minúsculas, números y guiones."
  }
}

variable "table_name" {
  type        = string
  description = "Nombre base de la tabla de órdenes. El módulo agrega el ambiente como sufijo; no debe incluir sufijos de ambiente escritos manualmente."
  default     = "orders"

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,200}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 200 caracteres y solo puede incluir letras, números, puntos, guiones bajos o guiones."
  }
}

variable "common_tags" {
  type        = map(string)
  description = "Etiquetas comunes de propiedad, clasificación y costos. Se combinan con las etiquetas administradas por el módulo sin reemplazarlas."
  default     = {}

  validation {
    condition = alltrue([
      for key, value in var.common_tags :
      length(trimspace(key)) > 0 &&
      length(trimspace(value)) > 0 &&
      length(key) <= 128 &&
      length(value) <= 256 &&
      !startswith(lower(key), "aws:") &&
      !contains(["name", "environment", "managedby", "module"], lower(key))
    ])
    error_message = "common_tags debe tener claves y valores no vacíos, respetar los límites de AWS, evitar el prefijo aws: y no usar las claves reservadas Name, Environment, ManagedBy o Module."
  }
}