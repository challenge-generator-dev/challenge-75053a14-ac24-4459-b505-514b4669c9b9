# Infraestructura de la tabla de órdenes

Este directorio raíz compone el módulo reutilizable `modules/orders-table` para crear la tabla DynamoDB que respalda las operaciones CRUD de órdenes. La tabla usa `orderId` como clave de partición de tipo `S` y facturación `PAY_PER_REQUEST`, por lo que no requiere capacidad aprovisionada.

## Prerrequisitos

- Terraform 1.9 o una versión compatible con la restricción del scaffold.
- AWS CLI configurado con un perfil o credenciales temporales del ambiente.
- Permisos para administrar DynamoDB en la cuenta y región de desarrollo.

No se deben agregar credenciales a `terraform.tfvars`, al módulo ni a los archivos `.tf`. La región del provider está fijada en `providers.tf`; la variable `aws_region` documenta el valor esperado y debe mantenerse alineada si se cambia ese archivo.

## Flujo de validación y despliegue

Ejecutar los comandos desde la raíz del proyecto, en este orden:

```bash
terraform fmt -recursive
terraform init
terraform validate
terraform plan
```

Revisar que el plan cree una sola tabla, que el nombre físico corresponda al ambiente y que las etiquetas incluyan las comunes más las administradas por el módulo. Solo después de esa revisión se aplica:

```bash
terraform apply
```

Para inspeccionar o retirar el ambiente de desarrollo:

```bash
terraform output
terraform destroy
```

El archivo `environments/dev/terraform.tfvars` permite reutilizar la composición con valores explícitos del ambiente:

```bash
terraform plan -var-file="environments/dev/terraform.tfvars"
```

## Conexión con el servidor

La salida `table_name` contiene el nombre físico creado, que puede incluir el sufijo del ambiente. El servidor no debe reconstruirlo manualmente: debe recibirlo mediante la variable de entorno `ORDERS_TABLE_NAME`.

En Linux o macOS:

```bash
export ORDERS_TABLE_NAME="$(terraform output -raw table_name)"
```

En PowerShell:

```powershell
$env:ORDERS_TABLE_NAME = terraform output -raw table_name
```

Para un archivo `.env` local del servidor, copiar el valor obtenido con `terraform output -raw table_name` en una entrada como `ORDERS_TABLE_NAME=orders-dev`. Ese archivo no debe versionarse si contiene configuración sensible.

La correspondencia es directa: `output "table_name"` alimenta `ORDERS_TABLE_NAME`; el ARN y el identificador de la tabla quedan disponibles como `table_arn` y `table_id` para políticas IAM de mínimo privilegio y verificaciones posteriores al despliegue.