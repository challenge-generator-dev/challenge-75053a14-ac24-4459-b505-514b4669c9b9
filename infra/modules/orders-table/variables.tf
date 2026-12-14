variable "table_name" {
  type        = string
  description = "Nombre base de la tabla de órdenes. El módulo agrega el ambiente como sufijo; debe contener entre 3 y 200 caracteres válidos para DynamoDB."

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,200}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 200 caracteres y solo puede incluir letras, números, puntos, guiones bajos o guiones."
  }
}

variable "environment" {
  type        = string
  description = "Ambiente de despliegue, por ejemplo dev, qa o prod. Se incorpora al nombre físico de la tabla y a sus etiquetas para identificar el entorno propietario."

  validation {
    condition = (
      length(var.environment) >= 2 &&
      length(var.environment) <= 32 &&
      can(regex("^[a-z0-9-]+$", var.environment))
    )
    error_message = "environment debe tener entre 2 y 32 caracteres y solo puede contener letras minúsculas, números y guiones."
  }
}

variable "tags" {
  type        = map(string)
  description = "Etiquetas adicionales para clasificación, propiedad y control de costos. Las claves reservadas Name, Environment, ManagedBy y Module son administradas por el módulo."
  default     = {}

  validation {
    condition = alltrue([
      for key, value in var.tags :
      length(trimspace(key)) > 0 &&
      length(trimspace(value)) > 0 &&
      length(key) <= 128 &&
      length(value) <= 256 &&
      !startswith(lower(key), "aws:")
    ])
    error_message = "Las etiquetas deben tener claves y valores no vacíos, respetar los límites de longitud de AWS y no utilizar el prefijo reservado aws:."
  }
}