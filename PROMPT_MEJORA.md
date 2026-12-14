# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/adapters/outbound/dynamodb/orders-table-verifier.ts` — La pieza p1 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | DynamoDB |
| `client` | `client/` | chapter, support | client | React | React |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate` — componente `infra` (support).
3. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
4. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`
- `client` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `client/src/adapters/outbound/http/orders-api-client.ts` — `HttpClient.get`: Se invoca `get` sobre `HttpClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/adapters/outbound/http/orders-api-client.ts` — `HttpClient.post`: Se invoca `post` sobre `HttpClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/adapters/outbound/http/orders-api-client.ts` — `HttpClient.put`: Se invoca `put` sobre `HttpClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e c2-1)

### Misión / candidato
Gestionar ordenes

### Reto
- Tema: Persistir ordenes en DynamoDB desde la interfaz
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de operaciones CRUD de ordenes en DynamoDB
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de la estructura de la base de datos — objetivo: Configurar el entorno de desarrollo y crear la estructura necesaria en DynamoDB para almacenar las ordenes. — entregable (NO resolver): Tabla de ordenes declarada en la infraestructura Terraform versionada de apoyo y verificador de estado y esquema implementado en el componente api.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "vitest run"
  },
  "infrastructure": {
    "tool": "terraform",
    "resource": "aws_dynamodb_table",
    "partitionKey": "orderId"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1190.0",
    "@aws-sdk/lib-dynamodb": "3.1190.0",
    "@types/cors": "2.8.19",
    "@types/supertest": "7.2.1",
    "dotenv": "18.0.10",
    "express": "4.22.3",
    "tsx": "4.23.16",
    "vitest": "5.1.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: api/src/config/environment.ts ===
import { config as loadDotenv } from 'dotenv';

/**
 * Configuracion no secreta del servidor. Los valores por defecto permiten
 * arrancar en local sin archivos .env; las credenciales AWS nunca se leen aqui.
 */
export interface Environment {
  readonly nodeEnv: string;
  readonly port: number;
  readonly logLevel: string;
  readonly awsRegion: string;
  readonly dynamoDbTableName: string;
  readonly ordersTableName: string;
  readonly dynamoDbEndpoint?: string;
  readonly isLocalDynamoDb: boolean;
}

export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';

let cachedEnvironment: Environment | undefined;

function normalizeOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function parsePort(rawValue: string | undefined): number {
  if (!rawValue) {
    return DEFAULT_HTTP_PORT;
  }
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    return DEFAULT_HTTP_PORT;
  }
  return parsed;
}

/**
 * Lee el entorno una sola vez y normaliza los valores invalidos hacia el
 * default local. No lanza errores por variables ausentes: el proceso HTTP
 * debe quedar escuchando aunque DynamoDB todavia no este disponible.
 */
export function loadEnvironment(): Environment {
  if (cachedEnvironment) {
    return cachedEnvironment;
  }

  loadDotenv();

  const dynamoDbEndpoint = normalizeOptional(process.env.DYNAMODB_ENDPOINT);
  const tableName =
    normalizeOptional(process.env.DYNAMODB_TABLE_NAME) ??
    normalizeOptional(process.env.ORDERS_TABLE_NAME) ??
    DEFAULT_ORDERS_TABLE_NAME;

  cachedEnvironment = {
    nodeEnv: normalizeOptional(process.env.NODE_ENV) ?? 'development',
    port: parsePort(process.env.PORT),
    logLevel: normalizeOptional(process.env.LOG_LEVEL) ?? 'info',
    awsRegion:
      normalizeOptional(process.env.AWS_REGION) ??
      normalizeOptional(process.env.AWS_DEFAULT_REGION) ??
      DEFAULT_AWS_REGION,
    dynamoDbTableName: tableName,
    ordersTableName: tableName,
    dynamoDbEndpoint,
    isLocalDynamoDb: dynamoDbEndpoint !== undefined,
  };

  return cachedEnvironment;
}

/** Util para pruebas que modifican process.env entre casos. */
export function resetEnvironmentCache(): void {
  cachedEnvironment = undefined;
}

export const environment: Environment = loadEnvironment();

// === ARCHIVO: api/src/config/dynamodb.ts ===
import {
  DynamoDBClient,
  DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Environment, loadEnvironment } from './environment';

/**
 * Alias de dominio para el cliente documental que usan los adaptadores de salida.
 */
export type DynamoDbDocumentClient = DynamoDBDocumentClient;

/**
 * Construye el cliente de bajo nivel. El constructor no abre conexiones, por
 * lo que crearlo durante el arranque no acopla la API a la disponibilidad de
 * DynamoDB. Solo un endpoint explicito activa el modo de desarrollo local.
 */
export function createDynamoDbClient(
  environmentConfig: Environment = loadEnvironment(),
): DynamoDBClient {
  const clientConfig: DynamoDBClientConfig = {
    region: environmentConfig.awsRegion,
  };

  if (environmentConfig.dynamoDbEndpoint) {
    clientConfig.endpoint = environmentConfig.dynamoDbEndpoint;
    clientConfig.credentials = {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'local',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'local',
    };
  }

  return new DynamoDBClient(clientConfig);
}

/**
 * El DocumentClient traduce entre objetos TypeScript y atributos de DynamoDB.
 * removeUndefinedValues evita enviar atributos vacios al serializar ordenes.
 */
export function createDynamoDbDocumentClient(
  client: DynamoDBClient = createDynamoDbClient(),
): DynamoDbDocumentClient {
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: false,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });
}

export const dynamoDbClient: DynamoDBClient = createDynamoDbClient();

export const dynamoDbDocumentClient: DynamoDbDocumentClient =
  createDynamoDbDocumentClient(dynamoDbClient);

export function getDynamoDbDocumentClient(): DynamoDbDocumentClient {
  return dynamoDbDocumentClient;
}

export function getOrdersTableName(): string {
  return loadEnvironment().dynamoDbTableName;
}

// === ARCHIVO: api/src/domain/order.ts ===
export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Valor y tipo comparten nombre para permitir OrderStatus.PENDING sin perder literales. */
export const OrderStatus = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
} as const;

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export interface OrderLine {
  readonly lineId: string;
  readonly description: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

export interface OrderProps {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly status?: OrderStatus;
  readonly lines?: OrderLine[];
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface OrderSnapshot {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly status: OrderStatus;
  readonly lines: OrderLine[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export class OrderValidationError extends Error {
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.name = 'OrderValidationError';
    this.field = field;
  }
}

/**
 * Entidad del nucleo: no conoce Express, AWS ni el formato de persistencia.
 * Sus reglas de negocio viven aqui; la persistencia la decide el adaptador de salida.
 */
export class Order {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly status: OrderStatus;
  readonly lines: OrderLine[];
  readonly createdAt: string;
  readonly updatedAt: string;

  constructor(props: OrderProps) {
    const createdAt = props.createdAt ?? new Date().toISOString();
    this.orderId = props.orderId;
    this.name = props.name;
    this.description = props.description;
    this.price = props.price;
    this.quantity = props.quantity;
    this.status = props.status ?? OrderStatus.PENDING;
    this.lines = props.lines ? props.lines.map((line) => ({ ...line })) : [];
    this.createdAt = createdAt;
    this.updatedAt = props.updatedAt ?? createdAt;
  }

  static create(props: OrderProps): Order {
    const order = new Order(props);
    order.assertValid();
    return order;
  }

  assertValid(): void {
    if (!this.orderId.trim()) {
      throw new OrderValidationError('orderId', 'orderId is required');
    }
    if (!this.name.trim()) {
      throw new OrderValidationError('name', 'name is required');
    }
    if (!Number.isFinite(this.price) || this.price < 0) {
      throw new OrderValidationError('price', 'price must be zero or greater');
    }
    if (!Number.isInteger(this.quantity) || this.quantity < 0) {
      throw new OrderValidationError(
        'quantity',
        'quantity must be a non-negative integer',
      );
    }
    if (!isOrderStatus(this.status)) {
      throw new OrderValidationError('status', 'status is not valid');
    }
    for (const line of this.lines) {
      if (!Number.isInteger(line.quantity) || line.quantity < 0) {
        throw new OrderValidationError(
          'lines',
          'line quantity must be a non-negative integer',
        );
      }
      if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) {
        throw new OrderValidationError(
          'lines',
          'line unitPrice must be zero or greater',
        );
      }
    }
  }

  get total(): number {
    if (this.lines.length === 0) {
      return this.price * this.quantity;
    }
    return this.lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
  }

  toPrimitives(): OrderSnapshot {
    return {
      orderId: this.orderId,
      name: this.name,
      description: this.description,
      price: this.price,
      quantity: this.quantity,
      status: this.status,
      lines: this.lines.map((line) => ({ ...line })),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

// === ARCHIVO: api/src/application/models/order-inputs.ts ===
import { OrderLine, OrderStatus } from '../../domain/order';

export const DEFAULT_LIST_ORDERS_LIMIT = 50;
export const MAX_LIST_ORDERS_LIMIT = 100;

export interface OrderLineInput {
  readonly lineId: string;
  readonly description: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

/** Entrada del caso de uso de creacion; orderId lo genera el nucleo. */
export interface CreateOrderInput {
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly lines?: OrderLineInput[];
}

export interface GetOrderInput {
  readonly orderId: string;
}

/**
 * cursor es opaco para el adaptador HTTP: transporta el LastEvaluatedKey
 * codificado y el nucleo no necesita conocer su representacion en DynamoDB.
 */
export interface ListOrdersInput {
  readonly limit?: number;
  readonly cursor?: string;
}

export interface UpdateOrderInput {
  readonly orderId: string;
  readonly name?: string;
  readonly description?: string;
  readonly price?: number;
  readonly quantity?: number;
  readonly status?: OrderStatus;
  readonly lines?: OrderLine[];
}

export interface DeleteOrderInput {
  readonly orderId: string;
}

export interface NormalizedListOrdersInput {
  readonly limit: number;
  readonly cursor?: string;
}

/**
 * Normaliza la paginacion para que todos los casos de uso apliquen los mismos
 * limites, sin confiar en valores arbitrarios provenientes de query strings.
 */
export function normalizeListOrdersInput(
  input: ListOrdersInput = {},
): NormalizedListOrdersInput {
  const requested = input.limit ?? DEFAULT_LIST_ORDERS_LIMIT;
  const safeLimit = Number.isInteger(requested) && requested > 0
    ? Math.min(requested, MAX_LIST_ORDERS_LIMIT)
    : DEFAULT_LIST_ORDERS_LIMIT;

  return {
    limit: safeLimit,
    cursor: input.cursor?.trim() ? input.cursor.trim() : undefined,
  };
}

// === ARCHIVO: api/src/application/models/table-description.ts ===
export const ORDERS_PARTITION_KEY = 'orderId';
export const ORDERS_PARTITION_KEY_TYPE = 'S';

export interface TableKeySchemaElement {
  readonly attributeName: string;
  readonly keyType: string;
}

export interface TableAttributeDefinition {
  readonly attributeName: string;
  readonly attributeType: string;
}

/**
 * Vista reducida de DescribeTable que el nucleo necesita para decidir si la
 * tabla puede usarse. El adaptador traduce el SDK a esta forma estable.
 */
export interface TableDescription {
  readonly tableName: string;
  readonly tableStatus: string;
  readonly keySchema: TableKeySchemaElement[];
  readonly attributeDefinitions: TableAttributeDefinition[];
  readonly billingMode?: string;
  readonly tableArn?: string;
  readonly itemCount?: number;
  readonly createdAt?: string;
}

/** Forma esperada de la tabla de ordenes, util para verificacion y pruebas. */
export function buildExpectedOrdersTableDescription(
  tableName: string,
): TableDescription {
  return {
    tableName,
    tableStatus: 'ACTIVE',
    billingMode: 'PAY_PER_REQUEST',
    keySchema: [
      {
        attributeName: ORDERS_PARTITION_KEY,
        keyType: 'HASH',
      },
    ],
    attributeDefinitions: [
      {
        attributeName: ORDERS_PARTITION_KEY,
        attributeType: ORDERS_PARTITION_KEY_TYPE,
      },
    ],
  };
}

export function hasExpectedOrdersKeySchema(
  description: TableDescription,
): boolean {
  return description.keySchema.some(
    (element) =>
      element.attributeName === ORDERS_PARTITION_KEY &&
      element.keyType === 'HASH',
  );
}

export function hasExpectedOrdersAttributeDefinitions(
  description: TableDescription,
): boolean {
  return description.attributeDefinitions.some(
    (attribute) =>
      attribute.attributeName === ORDERS_PARTITION_KEY &&
      attribute.attributeType === ORDERS_PARTITION_KEY_TYPE,
  );
}

// === ARCHIVO: api/src/application/models/table-readiness.ts ===
import {
  hasExpectedOrdersAttributeDefinitions,
  hasExpectedOrdersKeySchema,
  TableDescription,
} from './table-description';

export type TableReadinessStatus =
  | 'READY'
  | 'NOT_FOUND'
  | 'NOT_ACTIVE'
  | 'INVALID_SCHEMA'
  | 'UNKNOWN';

export type TableIssueSeverity = 'warning' | 'error';

export const TABLE_ISSUE_CODES = {
  TABLE_NOT_FOUND: 'TABLE_NOT_FOUND',
  TABLE_NOT_ACTIVE: 'TABLE_NOT_ACTIVE',
  INVALID_KEY_SCHEMA: 'INVALID_KEY_SCHEMA',
  INVALID_ATTRIBUTE_DEFINITION: 'INVALID_ATTRIBUTE_DEFINITION',
} as const;

export interface TableIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: TableIssueSeverity;
}

export interface TableReadiness {
  readonly tableName: string;
  readonly ready: boolean;
  readonly status: TableReadinessStatus;
  readonly tableStatus?: string;
  readonly issues: TableIssue[];
  readonly checkedAt: string;
}

/**
 * Evalua la disponibilidad sin lanzar excepciones: una tabla ausente o en
 * creacion es un estado esperado durante el arranque y se reporta como issue.
 */
export function evaluateTableReadiness(
  tableName: string,
  description: TableDescription | undefined,
  checkedAt: string = new Date().toISOString(),
): TableReadiness {
  if (!description) {
    return {
      tableName,
      ready: false,
      status: 'NOT_FOUND',
      issues: [
        {
          code: TABLE_ISSUE_CODES.TABLE_NOT_FOUND,
          message: 'The orders table does not exist yet',
          severity: 'error',
        },
      ],
      checkedAt,
    };
  }

  const issues: TableIssue[] = [];

  if (description.tableStatus !== 'ACTIVE') {
    issues.push({
      code: TABLE_ISSUE_CODES.TABLE_NOT_ACTIVE,
      message: 'The orders table is not active',
      severity: 'error',
    });
  }
  if (!hasExpectedOrdersKeySchema(description)) {
    issues.push({
      code: TABLE_ISSUE_CODES.INVALID_KEY_SCHEMA,
      message: 'The orders table must use orderId as HASH key',
      severity: 'error',
    });
  }
  if (!hasExpectedOrdersAttributeDefinitions(description)) {
    issues.push({
      code: TABLE_ISSUE_CODES.INVALID_ATTRIBUTE_DEFINITION,
      message: 'The orders table must define orderId as a string attribute',
      severity: 'error',
    });
  }

  const ready =
    description.tableStatus === 'ACTIVE' &&
    issues.every((issue) => issue.severity !== 'error');

  let status: TableReadinessStatus = 'READY';
  if (!ready) {
    status =
      description.tableStatus !== 'ACTIVE' ? 'NOT_ACTIVE' : 'INVALID_SCHEMA';
  }

  return {
    tableName,
    ready,
    status,
    tableStatus: description.tableStatus,
    issues,
    checkedAt,
  };
}

export function hasBlockingTableIssues(readiness: TableReadiness): boolean {
  return readiness.issues.some((issue) => issue.severity === 'error');
}

// === ARCHIVO: api/src/adapters/outbound/dynamodb/orders-table-verifier.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DescribeTableCommand,
  ResourceNotFoundException,
  type DescribeTableCommandOutput,
  type DynamoDBClient,
  type Table,
} from '@aws-sdk/client-dynamodb';
import { TableNotReadyError } from '../../../application/errors/application-errors';
import type {
  TableAttributeDefinition,
  TableDescription,
  TableKeySchemaElement,
} from '../../../application/models/table-description';
import type {
  TableIssue,
  TableReadiness,
  TableReadinessStatus,
} from '../../../application/models/table-readiness';

export type DynamoDbClient = Pick<DynamoDBClient, 'send'>;

export interface OrdersTableExpectedSchema {
  readonly keySchema: TableKeySchemaElement[];
  readonly attributeDefinitions: TableAttributeDefinition[];
}

export interface OrdersTableFoundSchema {
  readonly keySchema: TableKeySchemaElement[];
  readonly attributeDefinitions: TableAttributeDefinition[];
}

export interface OrdersTableIssue extends TableIssue {
  readonly expected?: unknown;
  readonly found?: unknown;
  readonly cause?: unknown;
}

export interface OrdersTableReadiness extends TableReadiness {
  readonly issues: OrdersTableIssue[];
  readonly expectedSchema?: OrdersTableExpectedSchema;
  readonly foundSchema?: OrdersTableFoundSchema;
  readonly cause?: unknown;
}

export class OrdersTableVerifier {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly tableName: string,
  ) {}

  async verify(): Promise<TableReadiness> {
    throw new Error('TODO(reto): verify');
  }

  assertCompatible(description: TableDescription): void {
    throw new Error('TODO(reto): assertCompatible');
  }

  private evaluateDescription(description: TableDescription): OrdersTableReadiness {
    throw new Error('TODO(reto): evaluateDescription');
  }

  private resolveStatus(
    ready: boolean,
    tableStatus: string,
  ): TableReadinessStatus {
    throw new Error('TODO(reto): resolveStatus');
  }

  private expectedSchema(): OrdersTableExpectedSchema {
    throw new Error('TODO(reto): expectedSchema');
  }

  private foundSchema(description: TableDescription): OrdersTableFoundSchema {
    throw new Error('TODO(reto): foundSchema');
  }

  private toTableDescription(table: Table): TableDescription {
    throw new Error('TODO(reto): toTableDescription');
  }

  private missingReadiness(cause?: unknown): OrdersTableReadiness {
    throw new Error('TODO(reto): missingReadiness');
  }

  private unavailableReadiness(cause: unknown): OrdersTableReadiness {
    throw new Error('TODO(reto): unavailableReadiness');
  }

  private isResourceNotFoundError(error: unknown): boolean {
    throw new Error('TODO(reto): isResourceNotFoundError');
  }

  private createTableNotReadyError(readiness: OrdersTableReadiness): Error {
    throw new Error('TODO(reto): createTableNotReadyError');
  }
}

// === ARCHIVO: api/src/adapters/outbound/dynamodb/dynamo-order-repository.ts ===
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';

import {
  ApplicationError,
  OrderNotFoundError,
} from '../../../application/errors/application-errors';
import type { OrderRepository } from '../../../application/ports/order-repository';
import type { DynamoDbDocumentClient } from '../../../config/dynamodb';
import { Order } from '../../../domain/order';
import type { OrderSnapshot } from '../../../domain/order';
import type { OrderItemRecord } from './order-item';

export class DynamoOrderRepository implements OrderRepository {
  constructor(
    private readonly client: DynamoDbDocumentClient,
    private readonly tableName: string,
  ) {}

  async create(order: Order): Promise<Order> {
    order.assertValid();
    const item = this.toItem(order);

    try {
      await this.client.send(
        new PutCommand({
          TableName: this.tableName,
          Item: item as unknown as Record<string, unknown>,
          ConditionExpression: 'attribute_not_exists(orderId)',
        }),
      );
      return order;
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        throw this.orderAlreadyExists(order.orderId, error);
      }
      throw this.repositoryUnavailable('create', error);
    }
  }

  async get(orderId: string): Promise<Order> {
    if (!orderId) {
      throw this.orderNotFound(orderId);
    }

    let output: { Item?: unknown };
    try {
      output = (await this.client.send(
        new GetCommand({
          TableName: this.tableName,
          Key: { orderId },
        }),
      )) as { Item?: unknown };
    } catch (error) {
      throw this.repositoryUnavailable('get', error);
    }

    if (!output.Item || typeof output.Item !== 'object') {
      throw this.orderNotFound(orderId);
    }

    try {
      return this.toDomain(output.Item as OrderItemRecord);
    } catch (error) {
      throw this.repositoryUnavailable('get', error);
    }
  }

  async list(): Promise<Order[]> {
    const ordersById = new Map<string, Order>();
    const seenCursors = new Set<string>();
    let exclusiveStartKey: Record<string, unknown> | undefined;

    do {
      let output: { Items?: unknown; LastEvaluatedKey?: unknown };

      try {
        const commandInput: {
          TableName: string;
          ExclusiveStartKey?: Record<string, unknown>;
        } = { TableName: this.tableName };

        if (exclusiveStartKey) {
          commandInput.ExclusiveStartKey = exclusiveStartKey;
        }

        output = (await this.client.send(new ScanCommand(commandInput))) as {
          Items?: unknown;
          LastEvaluatedKey?: unknown;
        };
      } catch (error) {
        throw this.repositoryUnavailable('list', error);
      }

      try {
        const items = Array.isArray(output.Items) ? output.Items : [];
        for (const item of items) {
          const order = this.toDomain(item as OrderItemRecord);
          if (!ordersById.has(order.orderId)) {
            ordersById.set(order.orderId, order);
          }
        }
      } catch (error) {
        throw this.repositoryUnavailable('list', error);
      }

      const nextKey =
        output.LastEvaluatedKey &&
        typeof output.LastEvaluatedKey === 'object' &&
        Object.keys(output.LastEvaluatedKey).length > 0
          ? (output.LastEvaluatedKey as Record<string, unknown>)
          : undefined;

      if (!nextKey) {
        break;
      }

      const cursor = JSON.stringify(nextKey);
      if (seenCursors.has(cursor)) {
        throw this.repositoryUnavailable(
          'list',
          new Error('DynamoDB returned a repeated pagination cursor'),
        );
      }

      seenCursors.add(cursor);
      exclusiveStartKey = nextKey;
    } while (exclusiveStartKey);

    return [...ordersById.values()];
  }

  async update(order: Order): Promise<Order> {
    order.assertValid();
    const snapshot = order.toPrimitives();

    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { orderId: order.orderId },
          UpdateExpression:
            'SET #name = :name, #description = :description, #price = :price, ' +
            '#quantity = :quantity, #status = :status, #lines = :lines, ' +
            '#updatedAt = :updatedAt',
          ConditionExpression: 'attribute_exists(orderId)',
          ExpressionAttributeNames: {
            '#name': 'name',
            '#description': 'description',
            '#price': 'price',
            '#quantity': 'quantity',
            '#status': 'status',
            '#lines': 'lines',
            '#updatedAt': 'updatedAt',
          },
          ExpressionAttributeValues: {
            ':name': snapshot.name,
            ':description': snapshot.description,
            ':price': snapshot.price,
            ':quantity': snapshot.quantity,
            ':status': snapshot.status,
            ':lines': snapshot.lines.map((line) => ({ ...line })),
            ':updatedAt': snapshot.updatedAt,
          },
          ReturnValues: 'ALL_NEW',
        }),
      );
      return order;
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        throw this.orderNotFound(order.orderId);
      }
      throw this.repositoryUnavailable('update', error);
    }
  }

  async remove(orderId: string): Promise<void> {
    if (!orderId) {
      throw this.orderNotFound(orderId);
    }

    try {
      await this.client.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { orderId },
          ConditionExpression: 'attribute_exists(orderId)',
        }),
      );
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        throw this.orderNotFound(orderId);
      }
      throw this.repositoryUnavailable('remove', error);
    }
  }

  private toItem(order: Order): OrderItemRecord {
    const snapshot = order.toPrimitives();
    const record = {
      orderId: snapshot.orderId,
      name: snapshot.name,
      description: snapshot.description,
      price: snapshot.price,
      quantity: snapshot.quantity,
      status: snapshot.status,
      lines: snapshot.lines.map((line) => ({ ...line })),
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
    };

    return record as unknown as OrderItemRecord;
  }

  private toDomain(item: OrderItemRecord): Order {
    const record = item as unknown as OrderSnapshot;

    return Order.create({
      orderId: record.orderId,
      name: record.name,
      description: record.description,
      price: record.price,
      quantity: record.quantity,
      status: record.status,
      lines: (record.lines ?? []).map((line) => ({
        lineId: line.lineId,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    if (!error || typeof error !== 'object') {
      return false;
    }

    const candidate = error as {
      name?: unknown;
      code?: unknown;
      __type?: unknown;
    };

    return [candidate.name, candidate.code, candidate.__type].some(
      (value) =>
        typeof value === 'string' && value.includes('ConditionalCheckFailedException'),
    );
  }

  private orderNotFound(orderId: string): OrderNotFoundError {
    const ErrorConstructor = OrderNotFoundError as unknown as new (
      ...args: any[]
    ) => OrderNotFoundError;
    const error = new ErrorConstructor(orderId);

    return Object.assign(error, {
      orderId,
      code: 'ORDER_NOT_FOUND',
      statusCode: 404,
      status: 404,
      details: { orderId },
    });
  }

  private orderAlreadyExists(orderId: string, cause: unknown): ApplicationError {
    const message = `Order ${orderId} already exists`;
    const ErrorConstructor = ApplicationError as unknown as new (
      ...args: any[]
    ) => ApplicationError;
    const error = new ErrorConstructor('ORDER_ALREADY_EXISTS', message, {
      orderId,
      operation: 'create',
      cause,
    });

    return Object.assign(error, {
      code: 'ORDER_ALREADY_EXISTS',
      message,
      orderId,
      operation: 'create',
      cause,
      details: { orderId },
      statusCode: 409,
      status: 409,
    });
  }

  private repositoryUnavailable(operation: string, cause: unknown): ApplicationError {
    const message = `Order repository is unavailable during ${operation}`;
    const ErrorConstructor = ApplicationError as unknown as new (
      ...args: any[]
    ) => ApplicationError;
    const error = new ErrorConstructor('REPOSITORY_UNAVAILABLE', message, {
      operation,
      cause,
    });

    return Object.assign(error, {
      name: 'RepositoryUnavailable',
      code: 'REPOSITORY_UNAVAILABLE',
      message,
      operation,
      cause,
      details: { operation, cause },
      statusCode: 503,
      status: 503,
    });
  }
}

// === ARCHIVO: api/src/adapters/inbound/http/orders-http-handlers.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type {
  HttpRequest,
  HttpResponse,
  HttpRouter,
} from '../../../application/ports/http-router';
import type { OrdersUseCase } from '../../../application/ports/orders-use-case';

/**
 * Adaptador HTTP de entrada para las ordenes.
 * Recibe el caso de uso por constructor y registra las rutas en el router.
 * Superficie de practica: la traduccion HTTP <-> caso de uso queda por implementar.
 */
export class OrdersHttpApi {
  constructor(private readonly useCase: OrdersUseCase) {}

  register(router: HttpRouter): void {
    router.post('/orders', (request, response) => this.createOrder(request, response));
    router.get('/orders', (request, response) => this.listOrders(request, response));
    router.get('/orders/:orderId', (request, response) => this.getOrder(request, response));
    router.put('/orders/:orderId', (request, response) => this.updateOrder(request, response));
    router.delete('/orders/:orderId', (request, response) => this.deleteOrder(request, response));
  }

  // TODO(reto): leer el cuerpo, invocar this.useCase.create y responder 201 con OrderResponse.
  private async createOrder(request: HttpRequest, response: HttpResponse): Promise<void> {
    throw new Error('TODO(reto): createOrder');
  }

  // TODO(reto): invocar this.useCase.list y responder 200 con OrderListResponse.
  private async listOrders(request: HttpRequest, response: HttpResponse): Promise<void> {
    throw new Error('TODO(reto): listOrders');
  }

  // TODO(reto): leer orderId de los parametros, invocar this.useCase.get y responder 200.
  private async getOrder(request: HttpRequest, response: HttpResponse): Promise<void> {
    throw new Error('TODO(reto): getOrder');
  }

  // TODO(reto): combinar parametros y cuerpo parcial, invocar this.useCase.update y responder 200.
  private async updateOrder(request: HttpRequest, response: HttpResponse): Promise<void> {
    throw new Error('TODO(reto): updateOrder');
  }

  // TODO(reto): invocar this.useCase.remove y responder 204 sin cuerpo.
  private async deleteOrder(request: HttpRequest, response: HttpResponse): Promise<void> {
    throw new Error('TODO(reto): deleteOrder');
  }

  private notImplemented(response: HttpResponse): void {
    throw new Error('TODO(reto): notImplemented');
  }
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import {
  DescribeTableCommand,
  ResourceNotFoundException,
  type DescribeTableCommandOutput,
  type Table,
} from '@aws-sdk/client-dynamodb';
import { describe, expect, it } from 'vitest';
import { TableNotReadyError } from '../application/errors/application-errors';
import type { TableDescription } from '../application/models/table-description';
import {
  OrdersTableVerifier,
  type DynamoDbClient,
  type OrdersTableReadiness,
} from '../adapters/outbound/dynamodb/orders-table-verifier';

type DescribeResponder = (
  command: DescribeTableCommand,
) => Promise<DescribeTableCommandOutput>;

class FakeDynamoDbClient {
  readonly commands: DescribeTableCommand[] = [];

  constructor(private readonly responder: DescribeResponder) {}

  async send(command: DescribeTableCommand): Promise<DescribeTableCommandOutput> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function asVerifierClient(client: FakeDynamoDbClient): DynamoDbClient {
  return client as unknown as DynamoDbClient;
}

function tableOutput(table: Table): DescribeTableCommandOutput {
  return { $metadata: {}, Table: table };
}

function compatibleActiveTable(overrides: Partial<Table> = {}): Table {
  return {
    TableName: 'orders',
    TableStatus: 'ACTIVE',
    KeySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'orderId', AttributeType: 'S' }],
    ...overrides,
  };
}

describe('OrdersTableVerifier', () => {
  it('Reconoce una tabla activa y compatible', async () => {
    const client = new FakeDynamoDbClient(async () =>
      tableOutput(compatibleActiveTable()),
    );
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();

    expect(readiness.ready).toBe(true);
    expect(readiness.status).toBe('ready');
    expect(readiness.tableName).toBe('orders');
    expect(readiness.tableStatus).toBe('ACTIVE');
    expect(readiness.issues).toEqual([]);
    expect(client.commands).toHaveLength(1);
    expect(client.commands[0]).toBeInstanceOf(DescribeTableCommand);
    expect(client.commands[0]?.input).toEqual({ TableName: 'orders' });
  });

  it('Informa una tabla ausente sin intentar crearla', async () => {
    const client = new FakeDynamoDbClient(async () => {
      throw new ResourceNotFoundException({
        message: 'Requested resource not found',
        $metadata: {},
      });
    });
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('missing');
    expect(readiness.issues[0]?.code).toBe('TABLE_NOT_FOUND');
    expect(client.commands).toHaveLength(1);
    expect(client.commands[0]).toBeInstanceOf(DescribeTableCommand);
  });

  it('Rechaza un esquema de claves incompatible', async () => {
    const foundKeySchema = [{ AttributeName: 'id', KeyType: 'HASH' }];
    const foundAttributeDefinitions = [{ AttributeName: 'id', AttributeType: 'S' }];
    const client = new FakeDynamoDbClient(async () =>
      tableOutput(
        compatibleActiveTable({
          KeySchema: foundKeySchema,
          AttributeDefinitions: foundAttributeDefinitions,
        }),
      ),
    );
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();
    const detailed = readiness as OrdersTableReadiness;

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('incompatible');
    expect(
      readiness.issues.some((issue) => issue.code === 'TABLE_KEY_SCHEMA_MISMATCH'),
    ).toBe(true);
    expect(detailed.expectedSchema).toEqual({
      keySchema: [{ attributeName: 'orderId', keyType: 'HASH' }],
      attributeDefinitions: [{ attributeName: 'orderId', attributeType: 'S' }],
    });
    expect(detailed.foundSchema).toEqual({
      keySchema: [{ attributeName: 'id', keyType: 'HASH' }],
      attributeDefinitions: [{ attributeName: 'id', attributeType: 'S' }],
    });
    expect(
      client.commands.every((command) => command instanceof DescribeTableCommand),
    ).toBe(true);

    const incompatibleDescription: TableDescription = {
      tableName: 'orders',
      tableStatus: 'ACTIVE',
      keySchema: [{ attributeName: 'id', keyType: 'HASH' }],
      attributeDefinitions: [{ attributeName: 'id', attributeType: 'S' }],
    };
    expect(() => verifier.assertCompatible(incompatibleDescription)).toThrow(
      TableNotReadyError,
    );
  });

  it('No da por lista una tabla que aun no esta activa', async () => {
    const client = new FakeDynamoDbClient(async () =>
      tableOutput(compatibleActiveTable({ TableStatus: 'CREATING' })),
    );
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('unavailable');
    expect(readiness.tableStatus).toBe('CREATING');
    expect(
      readiness.issues.some((issue) => issue.code === 'TABLE_NOT_ACTIVE'),
    ).toBe(true);
  });

  it('Traduce una falla del cliente en verificacion no disponible', async () => {
    const cause = new Error('connect ECONNREFUSED 127.0.0.1:8000');
    cause.name = 'NetworkingError';
    const client = new FakeDynamoDbClient(async () => {
      throw cause;
    });
    const verifier = new OrdersTableVerifier(asVerifierClient(client), 'orders');

    const readiness = await verifier.verify();
    const detailed = readiness as OrdersTableReadiness;

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('unavailable');
    expect(detailed.cause).toBe(cause);
    expect(detailed.issues[0]?.code).toBe('TABLE_VERIFICATION_UNAVAILABLE');
    expect(detailed.issues[0]?.cause).toBe(cause);
    expect(client.commands).toHaveLength(1);
  });
});

// === ARCHIVO: api/src/application/ports/orders-use-case.ts ===
import type { Order } from '../../domain/order';
import type {
  CreateOrderInput,
  DeleteOrderInput,
  GetOrderInput,
  ListOrdersInput,
  UpdateOrderInput,
} from '../models/order-inputs';

/**
 * Puerto de entrada que expone los casos de uso de órdenes.
 * Los adaptadores de entrada dependen de este contrato, no de la implementación.
 */
export interface OrdersUseCase {
  create(input: CreateOrderInput): Promise<Order>;
  get(input: GetOrderInput): Promise<Order>;
  list(input: ListOrdersInput): Promise<Order[]>;
  update(input: UpdateOrderInput): Promise<Order>;
  remove(input: DeleteOrderInput): Promise<void>;
}

// === ARCHIVO: api/src/application/ports/order-repository.ts ===
import type { Order } from '../../domain/order';

/**
 * Puerto de salida para persistir órdenes.
 * El núcleo de aplicación desconoce la tecnología que implementa este contrato.
 */
export interface OrderRepository {
  create(order: Order): Promise<Order>;
  get(orderId: string): Promise<Order>;
  list(): Promise<Order[]>;
  update(order: Order): Promise<Order>;
  remove(orderId: string): Promise<void>;
}

// === ARCHIVO: api/src/application/ports/http-router.ts ===
/**
 * Representación mínima de una petición HTTP independiente del framework.
 */
export interface HttpRequest {
  readonly body: unknown;
  readonly params: Readonly<Record<string, string>>;
  readonly query: Readonly<Record<string, unknown>>;
}

/**
 * Representación mínima de la respuesta HTTP usada por los handlers.
 */
export interface HttpResponse {
  status(statusCode: number): HttpResponse;
  json(payload: unknown): HttpResponse;
  send(payload?: unknown): HttpResponse;
}

export type HttpHandler = (
  request: HttpRequest,
  response: HttpResponse,
) => void | Promise<void>;

/**
 * Puerto de enrutamiento que permite registrar las operaciones del API
 * sin acoplar los handlers a Express u otro framework.
 */
export interface HttpRouter {
  get(path: string, handler: HttpHandler): void;
  post(path: string, handler: HttpHandler): void;
  put(path: string, handler: HttpHandler): void;
  delete(path: string, handler: HttpHandler): void;
}

// === ARCHIVO: api/src/application/errors/application-errors.ts ===
// Errores de aplicación: traducen fallas internas a códigos estables que el
// adaptador HTTP puede convertir en respuestas sin filtrar detalles internos.

export interface ApplicationErrorOptions {
  readonly code?: string;
  readonly message?: string;
  readonly statusCode?: number;
  readonly status?: number;
  readonly details?: Record<string, unknown>;
  readonly cause?: unknown;
  readonly expose?: boolean;
  readonly field?: string;
  readonly orderId?: string;
  readonly tableName?: string;
  readonly readiness?: unknown;
}

export interface ErrorResponse {
  readonly code: string;
  readonly message: string;
}

interface ErrorDefaults {
  readonly code: string;
  readonly message: string;
  readonly statusCode: number;
  readonly expose: boolean;
}

interface InspectedArguments {
  readonly options: ApplicationErrorOptions;
  readonly strings: string[];
  readonly positionalStatus?: number;
  readonly positionalDetails?: Record<string, unknown>;
  readonly errorMessage?: string;
  readonly rawObjects: Record<string, unknown>[];
}

interface NormalizedError {
  readonly code: string;
  readonly message: string;
  readonly statusCode: number;
  readonly details?: Record<string, unknown>;
  readonly cause?: unknown;
  readonly expose: boolean;
  readonly field?: string;
  readonly orderId?: string;
  readonly tableName?: string;
  readonly readiness?: unknown;
}

const APPLICATION_DEFAULTS: ErrorDefaults = {
  code: 'APPLICATION_ERROR',
  message: 'An unexpected application error occurred.',
  statusCode: 500,
  expose: false,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHttpStatusCode(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599;
}

function looksLikeErrorCode(value: string): boolean {
  return /^[A-Z][A-Z0-9_]{2,}$/.test(value);
}

function looksLikeFieldName(value: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_.\[\]-]{0,63}$/.test(value) && !/\s/.test(value);
}

function mergeDetails(
  current?: Record<string, unknown>,
  incoming?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  if (!current) {
    return incoming;
  }
  if (!incoming) {
    return current;
  }
  return { ...current, ...incoming };
}

function detailsWith(
  base: Record<string, unknown> | undefined,
  extra: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const defined = Object.fromEntries(
    Object.entries(extra).filter(([, value]) => value !== undefined),
  );
  return mergeDetails(base, Object.keys(defined).length > 0 ? defined : undefined);
}

function readOptions(record: Record<string, unknown>): ApplicationErrorOptions {
  const reserved = new Set([
    'code',
    'message',
    'statusCode',
    'status',
    'details',
    'cause',
    'expose',
    'field',
    'orderId',
    'tableName',
    'readiness',
  ]);
  const extras: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(record)) {
    if (!reserved.has(key) && value !== undefined) {
      extras[key] = value;
    }
  }

  const explicitDetails = isRecord(record.details) ? record.details : undefined;
  const details = explicitDetails ?? (Object.keys(extras).length > 0 ? extras : undefined);

  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
    statusCode: isHttpStatusCode(record.statusCode) ? record.statusCode : undefined,
    status: isHttpStatusCode(record.status) ? record.status : undefined,
    details,
    cause: record.cause,
    expose: typeof record.expose === 'boolean' ? record.expose : undefined,
    field: typeof record.field === 'string' ? record.field : undefined,
    orderId: typeof record.orderId === 'string' ? record.orderId : undefined,
    tableName: typeof record.tableName === 'string' ? record.tableName : undefined,
    readiness: record.readiness,
  };
}

function mergeOptions(
  current: ApplicationErrorOptions,
  incoming: ApplicationErrorOptions,
): ApplicationErrorOptions {
  return {
    code: incoming.code ?? current.code,
    message: incoming.message ?? current.message,
    statusCode: incoming.statusCode ?? current.statusCode,
    status: incoming.status ?? current.status,
    details: mergeDetails(current.details, incoming.details),
    cause: incoming.cause !== undefined ? incoming.cause : current.cause,
    expose: incoming.expose ?? current.expose,
    field: incoming.field ?? current.field,
    orderId: incoming.orderId ?? current.orderId,
    tableName: incoming.tableName ?? current.tableName,
    readiness: incoming.readiness ?? current.readiness,
  };
}

function inspectArguments(args: unknown[]): InspectedArguments {
  let options: ApplicationErrorOptions = {};
  let positionalStatus: number | undefined;
  let positionalDetails: Record<string, unknown> | undefined;
  let errorMessage: string | undefined;
  const strings: string[] = [];
  const rawObjects: Record<string, unknown>[] = [];

  for (const argument of args) {
    if (typeof argument === 'string') {
      strings.push(argument);
      continue;
    }

    if (typeof argument === 'number') {
      if (isHttpStatusCode(argument)) {
        positionalStatus = argument;
      }
      continue;
    }

    if (argument instanceof Error) {
      errorMessage ??= argument.message;
      if (options.cause === undefined) {
        options = mergeOptions(options, { cause: argument });
      }
      continue;
    }

    if (isRecord(argument)) {
      rawObjects.push(argument);
      options = mergeOptions(options, readOptions(argument));
      continue;
    }

    if (argument !== undefined && argument !== null) {
      positionalDetails = mergeDetails(positionalDetails, { value: argument });
      if (options.cause === undefined) {
        options = mergeOptions(options, { cause: argument });
      }
    }
  }

  return {
    options,
    strings,
    positionalStatus,
    positionalDetails,
    errorMessage,
    rawObjects,
  };
}

function inferStatusCode(code: string): number | undefined {
  const normalized = code.toUpperCase();

  if (normalized.includes('VALIDATION') || normalized.includes('INVALID')) {
    return 400;
  }
  if (normalized.includes('UNAUTHORIZED')) {
    return 401;
  }
  if (normalized.includes('FORBIDDEN')) {
    return 403;
  }
  if (normalized.includes('NOT_FOUND') || normalized.endsWith('_MISSING')) {
    return 404;
  }
  if (
    normalized.includes('ALREADY_EXISTS') ||
    normalized.includes('CONFLICT') ||
    normalized.includes('DUPLICATE')
  ) {
    return 409;
  }
  if (normalized.includes('UNAVAILABLE') || normalized.includes('NOT_READY')) {
    return 503;
  }
  return undefined;
}

function normalizeErrorArguments(args: unknown[]): NormalizedError {
  const input = inspectArguments(args);
  let code = input.options.code;
  let message = input.options.message;

  if (input.strings.length === 1) {
    const only = input.strings[0];
    if (code === undefined && looksLikeErrorCode(only)) {
      code = only;
    } else {
      message ??= only;
    }
  } else if (input.strings.length >= 2) {
    const [first, second] = input.strings;
    if (looksLikeErrorCode(first) && !looksLikeErrorCode(second)) {
      code ??= first;
      message ??= second;
    } else if (!looksLikeErrorCode(first) && looksLikeErrorCode(second)) {
      message ??= first;
      code ??= second;
    } else {
      code ??= first;
      message ??= second;
    }
  }

  code ??= APPLICATION_DEFAULTS.code;
  message ??= input.errorMessage ?? APPLICATION_DEFAULTS.message;

  const statusCode =
    input.options.statusCode ??
    input.options.status ??
    input.positionalStatus ??
    inferStatusCode(code) ??
    APPLICATION_DEFAULTS.statusCode;

  return {
    code,
    message,
    statusCode,
    details: mergeDetails(input.options.details, input.positionalDetails),
    cause: input.options.cause,
    expose: input.options.expose ?? APPLICATION_DEFAULTS.expose,
    field: input.options.field,
    orderId: input.options.orderId,
    tableName: input.options.tableName,
    readiness: input.options.readiness,
  };
}

export class ApplicationError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details?: Record<string, unknown>;
  readonly expose: boolean;
  readonly field?: string;
  readonly orderId?: string;
  readonly tableName?: string;
  readonly readiness?: unknown;

  constructor(...args: unknown[]) {
    const normalized = normalizeErrorArguments(args);
    super(normalized.message, normalized.cause !== undefined ? { cause: normalized.cause } : undefined);
    this.name = new.target.name;
    this.code = normalized.code;
    this.statusCode = normalized.statusCode;
    this.details = normalized.details;
    this.expose = normalized.expose;
    this.field = normalized.field;
    this.orderId = normalized.orderId;
    this.tableName = normalized.tableName;
    this.readiness = normalized.readiness;
  }

  toResponse(): ErrorResponse {
    return {
      code: this.code,
      message: this.expose ? this.message : APPLICATION_DEFAULTS.message,
    };
  }
}

export class ValidationError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let field = input.options.field;
    let message = input.options.message;

    if (input.strings.length === 1) {
      const only = input.strings[0];
      if (field === undefined && looksLikeFieldName(only) && !message) {
        field = only;
      } else {
        message ??= only;
      }
    } else if (input.strings.length >= 2) {
      const [first, second] = input.strings;
      if (looksLikeFieldName(first) && !first.includes(' ')) {
        field ??= first;
        message ??= second;
      } else {
        message ??= first;
        field ??= second;
      }
    }

    message ??=
      field !== undefined
        ? `The field ${field} is invalid.`
        : 'The request contains invalid data.';

    const statusCode =
      input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 400;
    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { field },
    );

    super(message, {
      code: input.options.code ?? 'VALIDATION_ERROR',
      statusCode,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      field,
    });
  }
}

export class InvalidOrderError extends ValidationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let field = input.options.field;
    let orderId = input.options.orderId;
    let message = input.options.message;

    if (input.strings.length === 1 && !message) {
      message = input.strings[0];
    } else if (input.strings.length >= 2) {
      message ??= input.strings[0];
      field ??= input.strings[1];
    }

    message ??=
      orderId !== undefined
        ? `Order ${orderId} contains invalid data.`
        : 'The order contains invalid data.';

    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { field, orderId },
    );

    super(message, {
      code: input.options.code ?? 'INVALID_ORDER',
      statusCode: input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 400,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      field,
      orderId,
    });
  }
}

export class OrderNotFoundError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let orderId = input.options.orderId;
    let message = input.options.message;
    let code = input.options.code ?? 'ORDER_NOT_FOUND';

    if (input.strings.length === 1) {
      const only = input.strings[0];
      if (looksLikeErrorCode(only) && input.options.code === undefined) {
        code = only;
      } else {
        orderId ??= only;
      }
    } else if (input.strings.length >= 2) {
      const [first, second] = input.strings;

      if (looksLikeErrorCode(first) && !looksLikeErrorCode(second)) {
        code = first;
        message ??= second;
      } else if (first.includes(' ') && !second.includes(' ')) {
        message ??= first;
        orderId ??= second;
      } else {
        orderId ??= first;
        message ??= second;
      }
    }

    message ??=
      orderId !== undefined
        ? `Order ${orderId} was not found.`
        : 'The requested order was not found.';

    const statusCode =
      input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 404;
    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { orderId },
    );

    super(message, {
      code,
      statusCode,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      orderId,
    });
  }
}

export class TableNotAvailableError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let tableName = input.options.tableName;
    let message = input.options.message;
    let code = input.options.code ?? 'TABLE_NOT_AVAILABLE';
    let readiness = input.options.readiness;

    for (const raw of input.rawObjects) {
      if (
        readiness === undefined &&
        ('ready' in raw || 'issues' in raw || 'tableStatus' in raw)
      ) {
        readiness = raw;
      }
    }

    if (input.strings.length === 1 && !message) {
      const only = input.strings[0];
      if (looksLikeErrorCode(only) && input.options.code === undefined) {
        code = only;
      } else {
        tableName ??= only;
      }
    } else if (input.strings.length >= 2) {
      const [first, second] = input.strings;

      if (looksLikeErrorCode(first) && !looksLikeErrorCode(second)) {
        code = first;
        message ??= second;
      } else if (first.includes(' ') && !second.includes(' ')) {
        message ??= first;
        tableName ??= second;
      } else {
        tableName ??= first;
        message ??= second;
      }
    }

    message ??=
      tableName !== undefined
        ? `The DynamoDB table ${tableName} is not available or is not compatible with the orders schema.`
        : 'The orders table is not available or is not compatible with the expected schema.';

    const statusCode =
      input.options.statusCode ?? input.options.status ?? input.positionalStatus ?? 503;
    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { tableName },
    );

    super(message, {
      code,
      statusCode,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? false,
      tableName,
      readiness,
    });
  }
}

export class OrderAlreadyExistsError extends ApplicationError {
  constructor(...args: unknown[]) {
    const input = inspectArguments(args);
    let orderId = input.options.orderId;
    let message = input.options.message;

    if (input.strings.length === 1 && !message) {
      orderId ??= input.strings[0];
    } else if (input.strings.length >= 2) {
      orderId ??= input.strings[0];
      message ??= input.strings[1];
    }

    message ??=
      orderId !== undefined
        ? `Order ${orderId} already exists.`
        : 'An order with the same identifier already exists.';

    const details = detailsWith(
      mergeDetails(input.options.details, input.positionalDetails),
      { orderId },
    );

    super(message, {
      code: input.options.code ?? 'ORDER_ALREADY_EXISTS',
      statusCode: input.options.statusCode ?? input.options.status ?? 409,
      details,
      cause: input.options.cause,
      expose: input.options.expose ?? true,
      orderId,
    });
  }
}

export {
  ApplicationError as RepositoryError,
  OrderAlreadyExistsError as OrderConflictError,
  OrderNotFoundError as OrderNotFound,
  TableNotAvailableError as TableNotAvailable,
  TableNotAvailableError as TableNotReadyError,
};

export function isApplicationError(error: unknown): error is ApplicationError {
  return error instanceof ApplicationError;
}

// === ARCHIVO: api/src/adapters/outbound/dynamodb/order-item.ts ===
import { Order } from '../../../domain/order';
import type { OrderLine, OrderSnapshot, OrderStatus } from '../../../domain/order';

/**
 * Atributo que actua como clave de particion de la tabla de ordenes.
 * Se mantiene en un unico lugar para que el mapeo y las condiciones de
 * escritura usen exactamente el mismo nombre que la infraestructura.
 */
export const ORDER_ITEM_PARTITION_KEY = 'orderId';

/**
 * Representacion persistida de una linea de la orden. Se mantiene separada
 * del tipo de dominio para que un cambio en DynamoDB no obligue a cambiar
 * la entidad Order.
 */
export interface OrderItemLineRecord {
  lineId: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Forma plana de un item de la tabla de ordenes. Los nombres coinciden con
 * los atributos esperados por DynamoDB y el indice abierto permite agregar
 * atributos de soporte sin romper el contrato de persistencia.
 */
export interface OrderItemRecord {
  orderId: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  status?: OrderStatus;
  lines?: OrderItemLineRecord[];
  createdAt: string;
  updatedAt: string;
  [attribute: string]: unknown;
}

/** Alias de compatibilidad para consumidores que nombran el item como OrderItem. */
export type OrderItem = OrderItemRecord;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toLineRecords(lines: readonly OrderLine[] | undefined): OrderItemLineRecord[] {
  return (lines ?? []).map((line) => ({
    lineId: line.lineId,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
  }));
}

function toOrderLines(lines: readonly OrderItemLineRecord[] | undefined): OrderLine[] {
  return (lines ?? []).map((line) => ({
    lineId: line.lineId,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
  }));
}

/**
 * Convierte el agregado de dominio en el item que se escribe en DynamoDB.
 * Se trabaja sobre la fotografia inmutable para no filtrar referencias del
 * dominio hacia el cliente de AWS.
 */
export function toOrderItemRecord(order: Order): OrderItemRecord {
  const snapshot: OrderSnapshot = order.toPrimitives();

  return {
    orderId: snapshot.orderId,
    name: snapshot.name,
    description: snapshot.description,
    price: snapshot.price,
    quantity: snapshot.quantity,
    status: snapshot.status,
    lines: toLineRecords(snapshot.lines),
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  };
}

/**
 * Reconstruye el agregado desde un item de DynamoDB. La validacion de negocio
 * queda en manos de Order.create; el adaptador solo traduce la forma de los
 * datos y no duplica reglas del dominio.
 */
export function toOrderFromItem(item: OrderItemRecord): Order {
  return Order.create({
    orderId: item.orderId,
    name: item.name,
    description: item.description,
    price: item.price,
    quantity: item.quantity,
    status: item.status,
    lines: toOrderLines(item.lines),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  });
}

/**
 * Verificacion defensiva para lecturas crudas del DocumentClient antes de
 * intentar reconstruir el dominio. Evita que un item incompleto produzca
 * errores poco claros en la capa de aplicacion.
 */
export function isOrderItemRecord(value: unknown): value is OrderItemRecord {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.orderId === 'string' &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.price === 'number' &&
    typeof value.quantity === 'number' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export class OrderItemMapper {
  static toItem(order: Order): OrderItemRecord {
    return toOrderItemRecord(order);
  }

  static toDomain(item: OrderItemRecord): Order {
    return toOrderFromItem(item);
  }
}

export const mapOrderToItem = toOrderItemRecord;
export const mapItemToOrder = toOrderFromItem;

// === ARCHIVO: api/src/adapters/inbound/http/order-http.dto.ts ===
import { Order } from '../../../domain/order';
import type { OrderSnapshot } from '../../../domain/order';

/**
 * Cuerpo aceptado por POST /orders. El contrato HTTP es deliberadamente
 * pequeno: la identidad, las marcas de tiempo y el estado inicial los asigna
 * el caso de uso, no el cliente.
 */
export interface CreateOrderRequest {
  name: string;
  description: string;
  price: number;
  quantity: number;
}

/**
 * Cuerpo aceptado por PUT /orders/{orderId}. Todos los campos son opcionales
 * para permitir actualizaciones parciales sin exponer atributos internos.
 */
export interface UpdateOrderRequest {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
}

/** Contrato de salida de una orden individual. */
export interface OrderResponse {
  orderId: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

/** Contrato de salida para GET /orders, incluida la coleccion vacia. */
export interface OrderListResponse {
  orders: OrderResponse[];
  count: number;
}

/** Contrato uniforme de error; nunca incluye mensajes internos de AWS. */
export interface ErrorResponse {
  code: string;
  message: string;
}

/** Respuesta de DELETE /orders/{orderId}: 204 sin cuerpo. */
export type NoContentResponse = undefined;

export type CreateOrderRequestDto = CreateOrderRequest;
export type UpdateOrderRequestDto = UpdateOrderRequest;
export type OrderResponseDto = OrderResponse;
export type OrderListResponseDto = OrderListResponse;
export type ErrorResponseDto = ErrorResponse;
export type NoContentResponseDto = NoContentResponse;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function toSnapshot(source: Order | OrderSnapshot): OrderSnapshot {
  return source instanceof Order ? source.toPrimitives() : source;
}

/**
 * Mapea el agregado o su fotografia al contrato publico. Al centralizar la
 * conversion se evita que los handlers expongan accidentalmente atributos
 * internos como el estado o las lineas.
 */
export function toOrderResponse(source: Order | OrderSnapshot): OrderResponse {
  const snapshot = toSnapshot(source);

  return {
    orderId: snapshot.orderId,
    name: snapshot.name,
    description: snapshot.description,
    price: snapshot.price,
    quantity: snapshot.quantity,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  };
}

export function toOrderListResponse(
  sources: readonly (Order | OrderSnapshot)[],
  count?: number,
): OrderListResponse {
  const orders = sources.map((source) => toOrderResponse(source));

  return {
    orders,
    count: count ?? orders.length,
  };
}

export function toErrorResponse(code: string, message: string): ErrorResponse {
  return { code, message };
}

export function toNoContentResponse(): NoContentResponse {
  return undefined;
}

/**
 * Validacion estructural de entrada. La validacion semantica pertenece al
 * dominio y al caso de uso; aqui solo se protege la frontera de transporte.
 */
export function isCreateOrderRequest(value: unknown): value is CreateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    isFiniteNumber(value.price) &&
    isFiniteNumber(value.quantity)
  );
}

export function isUpdateOrderRequest(value: unknown): value is UpdateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.name === undefined || typeof value.name === 'string') &&
    (value.description === undefined || typeof value.description === 'string') &&
    (value.price === undefined || isFiniteNumber(value.price)) &&
    (value.quantity === undefined || isFiniteNumber(value.quantity))
  );
}

// === ARCHIVO: api/src/application/ports/id-generator.ts ===
/**
 * Puerto de salida que desacopla los casos de uso del mecanismo concreto
 * utilizado para producir identificadores únicos de órdenes.
 */
export type OrderId = string;

export interface IdGenerator {
  generate(): OrderId;
}

export type OrderIdGenerator = IdGenerator;

export const ID_GENERATOR = Symbol('IdGenerator');

const MAX_ORDER_ID_LENGTH = 128;

export class IdGenerationError extends Error {
  readonly code = 'ID_GENERATION_FAILED';

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'IdGenerationError';
  }
}

export function isOrderId(value: unknown): value is OrderId {
  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= MAX_ORDER_ID_LENGTH;
}

export function normalizeOrderId(value: unknown): OrderId {
  if (!isOrderId(value)) {
    throw new IdGenerationError(
      `El identificador generado debe ser un texto no vacío de máximo ${MAX_ORDER_ID_LENGTH} caracteres.`,
    );
  }

  return value.trim();
}

// === ARCHIVO: api/src/adapters/outbound/id/uuid-id-generator.ts ===
/**
 * Adaptador basado en UUID v4. La fábrica puede sustituirse en pruebas sin
 * acoplar la aplicación al módulo crypto de Node.
 */
import { randomUUID } from 'node:crypto';

import {
  IdGenerationError,
  IdGenerator,
  normalizeOrderId,
  OrderId,
} from '../../../application/ports/id-generator';

export type UuidFactory = () => string;

export class UuidIdGenerator implements IdGenerator {
  private readonly uuidFactory: UuidFactory;

  constructor(uuidFactory: UuidFactory = randomUUID) {
    if (typeof uuidFactory !== 'function') {
      throw new IdGenerationError('La fábrica UUID configurada no es válida.');
    }

    this.uuidFactory = uuidFactory;
  }

  generate(): OrderId {
    try {
      return normalizeOrderId(this.uuidFactory());
    } catch (error) {
      if (error instanceof IdGenerationError) {
        throw error;
      }

      throw new IdGenerationError(
        'No fue posible generar el identificador único de la orden.',
        { cause: error },
      );
    }
  }
}

export function createUuidIdGenerator(uuidFactory?: UuidFactory): IdGenerator {
  return new UuidIdGenerator(uuidFactory);
}

// === ARCHIVO: api/src/application/orders.service.ts ===
import { Order, OrderValidationError, isOrderStatus } from '../domain/order';
import type { OrderLine, OrderProps } from '../domain/order';
import {
  ValidationError,
  OrderNotFoundError,
} from './errors/application-errors';
import type {
  CreateOrderInput,
  DeleteOrderInput,
  GetOrderInput,
  ListOrdersInput,
  UpdateOrderInput,
} from './models/order-inputs';
import type { IdGenerator } from './ports/id-generator';
import type { OrderRepository } from './ports/order-repository';
import type { OrdersUseCase } from './ports/orders-use-case';

/**
 * Caso de uso de ordenes: valida las entradas, coordina el generador de ids
 * y delega toda la persistencia en el puerto OrderRepository.
 */
export class OrdersService implements OrdersUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly idGenerator: IdGenerator,
  ) {}

  async create(input: CreateOrderInput): Promise<Order> {
    this.assertCreateInput(input);

    const orderId = this.idGenerator.generate();
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new ValidationError('The generated orderId is not valid.');
    }

    const timestamp = new Date().toISOString();
    const order = this.buildOrder({
      orderId: orderId.trim(),
      name: input.name.trim(),
      description: input.description.trim(),
      price: input.price,
      quantity: input.quantity,
      lines: this.copyInputLines(input.lines),
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    return this.orderRepository.create(order);
  }

  async get(input: GetOrderInput): Promise<Order> {
    const orderId = this.requireOrderId(input.orderId);
    const order = await this.orderRepository.get(orderId);

    if (!order) {
      throw new OrderNotFoundError(orderId);
    }

    return order;
  }

  async list(input: ListOrdersInput): Promise<Order[]> {
    this.assertListInput(input);
    const orders = await this.orderRepository.list();
    return Array.isArray(orders) ? orders : [];
  }

  async update(input: UpdateOrderInput): Promise<Order> {
    const orderId = this.requireOrderId(input.orderId);
    this.assertUpdateInput(input);

    const current = await this.orderRepository.get(orderId);
    if (!current) {
      throw new OrderNotFoundError(orderId);
    }

    const snapshot = current.toPrimitives();
    const updatedOrder = this.buildOrder({
      orderId: snapshot.orderId,
      name: input.name === undefined ? snapshot.name : input.name.trim(),
      description:
        input.description === undefined
          ? snapshot.description
          : input.description.trim(),
      price: input.price === undefined ? snapshot.price : input.price,
      quantity:
        input.quantity === undefined ? snapshot.quantity : input.quantity,
      status: input.status === undefined ? snapshot.status : input.status,
      lines: input.lines === undefined ? snapshot.lines : input.lines,
      createdAt: snapshot.createdAt,
      updatedAt: new Date().toISOString(),
    });

    return this.orderRepository.update(updatedOrder);
  }

  async remove(input: DeleteOrderInput): Promise<void> {
    const orderId = this.requireOrderId(input.orderId);
    const order = await this.orderRepository.get(orderId);

    if (!order) {
      throw new OrderNotFoundError(orderId);
    }

    await this.orderRepository.remove(orderId);
  }

  private buildOrder(props: OrderProps): Order {
    try {
      const order = Order.create(props);
      order.assertValid();
      return order;
    } catch (error) {
      if (error instanceof OrderValidationError) {
        throw new ValidationError(error.message);
      }
      throw error;
    }
  }

  private assertCreateInput(input: CreateOrderInput): void {
    if (!input || typeof input !== 'object') {
      throw new ValidationError('The order payload is required.');
    }

    this.requireText(input.name, 'name');
    this.requireText(input.description, 'description');
    this.requirePrice(input.price);
    this.requireQuantity(input.quantity);
    this.assertInputLines(input.lines);
  }

  private assertUpdateInput(input: UpdateOrderInput): void {
    if (!input || typeof input !== 'object') {
      throw new ValidationError('The order update payload is required.');
    }

    if (input.name !== undefined) {
      this.requireText(input.name, 'name');
    }
    if (input.description !== undefined) {
      this.requireText(input.description, 'description');
    }
    if (input.price !== undefined) {
      this.requirePrice(input.price);
    }
    if (input.quantity !== undefined) {
      this.requireQuantity(input.quantity);
    }
    if (input.status !== undefined && !isOrderStatus(input.status)) {
      throw new ValidationError('The order status is not supported.');
    }
    if (input.lines !== undefined) {
      this.assertInputLines(input.lines);
    }
  }

  private assertListInput(input: ListOrdersInput): void {
    if (!input || typeof input !== 'object') {
      return;
    }

    if (
      input.limit !== undefined &&
      (!Number.isInteger(input.limit) || input.limit <= 0)
    ) {
      throw new ValidationError('The list limit must be a positive integer.');
    }

    if (input.cursor !== undefined && input.cursor.trim().length === 0) {
      throw new ValidationError('The list cursor cannot be empty.');
    }
  }

  private requireOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new ValidationError('orderId is required.');
    }
    return orderId.trim();
  }

  private requireText(value: string, field: string): void {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new ValidationError(`${field} must be a non-empty string.`);
    }
  }

  private requirePrice(price: number): void {
    if (!Number.isFinite(price) || price <= 0) {
      throw new ValidationError('price must be a finite number greater than zero.');
    }
  }

  private requireQuantity(quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ValidationError('quantity must be a positive integer.');
    }
  }

  private assertInputLines(lines: unknown): void {
    if (lines === undefined) {
      return;
    }
    if (!Array.isArray(lines)) {
      throw new ValidationError('lines must be an array.');
    }

    for (const line of lines) {
      if (
        !line ||
        typeof line.lineId !== 'string' ||
        line.lineId.trim().length === 0 ||
        typeof line.description !== 'string' ||
        line.description.trim().length === 0 ||
        !Number.isInteger(line.quantity) ||
        line.quantity <= 0 ||
        !Number.isFinite(line.unitPrice) ||
        line.unitPrice < 0
      ) {
        throw new ValidationError('Every order line must contain valid values.');
      }
    }
  }

  private copyInputLines(
    lines: CreateOrderInput['lines'],
  ): OrderLine[] | undefined {
    return lines?.map((line) => ({
      lineId: line.lineId,
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    }));
  }
}

export default OrdersService;

// === ARCHIVO: api/src/app.module.ts ===
// Módulo raíz de la aplicación: compone la configuración, el adaptador de
// DynamoDB y el adaptador HTTP. Las conexiones y la verificación de la tabla
// se hacen al primer uso y en segundo plano; el arranque nunca depende de ellas.

import { DynamoDbDocumentClient, getDynamoDbDocumentClient } from './config/dynamodb';
import { loadEnvironment } from './config/environment';
import { DynamoOrderRepository } from './adapters/outbound/dynamodb/dynamo-order-repository';
import { OrdersTableVerifier } from './adapters/outbound/dynamodb/orders-table-verifier';
import { OrdersHttpApi } from './adapters/inbound/http/orders-http-handlers';
import { UuidIdGenerator } from './adapters/outbound/id/uuid-id-generator';
import { OrdersService } from './application/orders.service';
import type { HttpRouter } from './application/ports/http-router';
import type { OrdersUseCase } from './application/ports/orders-use-case';

export interface AppModule {
  readonly useCase: OrdersUseCase;
  readonly httpApi: OrdersHttpApi;
  registerRoutes(router: HttpRouter): void;
  verifyTableInBackground(): void;
}

function logBackgroundFailure(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[${context}] ${message}`);
}

export function createAppModule(): AppModule {
  const environment = loadEnvironment();
  const documentClient: DynamoDbDocumentClient = getDynamoDbDocumentClient();
  const tableName = environment.ordersTableName;

  const repository = new DynamoOrderRepository(documentClient, tableName);
  const idGenerator = new UuidIdGenerator();
  const useCase: OrdersUseCase = new OrdersService(repository, idGenerator);
  const httpApi = new OrdersHttpApi(useCase);

  const verifier = new OrdersTableVerifier(documentClient as any, tableName);

  return {
    useCase,
    httpApi,
    registerRoutes(router: HttpRouter): void {
      httpApi.register(router);
    },
    verifyTableInBackground(): void {
      verifier
        .verify()
        .then((readiness) => {
          if (!readiness.ready) {
            console.warn(
              `[orders-table] La tabla ${tableName} no está lista: ${readiness.status}`,
            );
          }
        })
        .catch((error: unknown) => logBackgroundFailure('orders-table', error));
    },
  };
}

// === ARCHIVO: api/src/app.ts ===
import express, { type NextFunction, type Request, type Response } from 'express';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { Environment } from './config/environment';
import { ApplicationError } from './application/errors/application-errors';
import type {
  HttpHandler,
  HttpRequest,
  HttpResponse,
  HttpRouter,
} from './application/ports/http-router';
import { OrdersService } from './application/orders.service';
import { DynamoOrderRepository } from './adapters/outbound/dynamodb/dynamo-order-repository';
import { UuidIdGenerator } from './adapters/outbound/id/uuid-id-generator';
import { OrdersHttpApi } from './adapters/inbound/http/orders-http-handlers';

/**
 * Crea el cliente de documentos de DynamoDB. La creacion no abre conexiones:
 * los errores de red aparecen al primer uso, no durante el arranque.
 * DYNAMODB_ENDPOINT se aplica solo cuando esta definido (desarrollo local).
 */
export function createDocumentClient(env: Environment): DynamoDBDocumentClient {
  const client = new DynamoDBClient({
    region: env.awsRegion,
    ...(env.dynamoDbEndpoint ? { endpoint: env.dynamoDbEndpoint } : {}),
  });
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
  });
}

/** Envoltorio de la respuesta de Express que expone el contrato HttpResponse. */
class ExpressResponse {
  constructor(private readonly res: Response) {}

  status(code: number): this {
    this.res.status(code);
    return this;
  }

  json(payload: unknown): this {
    this.res.json(payload);
    return this;
  }

  send(payload?: unknown): this {
    this.res.send(payload);
    return this;
  }
}

/**
 * Adaptador que implementa el puerto HttpRouter sobre Express.
 * Traduce peticion y respuesta, y convierte cualquier rechazo del handler
 * en una respuesta HTTP: ninguna promesa queda sin manejar.
 */
class ExpressHttpRouter implements HttpRouter {
  constructor(private readonly app: express.Express) {}

  get(path: string, handler: HttpHandler): void {
    this.app.get(path, this.adapt(handler));
  }

  post(path: string, handler: HttpHandler): void {
    this.app.post(path, this.adapt(handler));
  }

  put(path: string, handler: HttpHandler): void {
    this.app.put(path, this.adapt(handler));
  }

  delete(path: string, handler: HttpHandler): void {
    this.app.delete(path, this.adapt(handler));
  }

  private adapt(handler: HttpHandler) {
    return (req: Request, res: Response): void => {
      const request = {
        body: req.body,
        params: req.params,
        query: req.query,
      } as HttpRequest;
      const response = new ExpressResponse(res) as unknown as HttpResponse;

      Promise.resolve()
        .then(() => handler(request, response))
        .catch((error: unknown) => this.sendError(res, error));
    };
  }

  private sendError(res: Response, error: unknown): void {
    if (res.headersSent) {
      return;
    }
    if (error instanceof ApplicationError) {
      res.status(error.statusCode).json({
        code: error.code,
        message: error.expose ? error.message : 'Error interno del servidor',
      });
      return;
    }
    console.error('Error no controlado en el handler HTTP', error);
    res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error interno del servidor' });
  }
}

/**
 * Compone la aplicacion: cliente de DynamoDB -> repositorio -> caso de uso -> adaptador HTTP.
 * Es la unica capa que conoce a todas las demas (raiz de composicion).
 */
export function buildApp(env: Environment): express.Express {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  const documentClient = createDocumentClient(env);
  const repository = new DynamoOrderRepository(documentClient, env.dynamoDbTableName);
  const useCase = new OrdersService(repository, new UuidIdGenerator());

  new OrdersHttpApi(useCase).register(new ExpressHttpRouter(app));

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ code: 'NOT_FOUND', message: 'Ruta no encontrada' });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) {
      return;
    }
    if ((error as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ code: 'BAD_JSON', message: 'El cuerpo no es JSON valido' });
      return;
    }
    console.error('Error no controlado en la aplicacion', error);
    res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error interno del servidor' });
  });

  return app;
}

// === ARCHIVO: api/src/main.ts ===
import { loadEnvironment } from './config/environment';
import { buildApp } from './app';

/**
 * Punto de entrada. Levanta el servidor HTTP sin esperar a DynamoDB: si la base
 * no responde, el fallo aparece en la peticion concreta y el proceso sigue vivo.
 */
function main(): void {
  const env = loadEnvironment();
  const app = buildApp(env);

  const server = app.listen(env.port, () => {
    console.log(`API escuchando en http://localhost:${env.port}`);
  });

  server.on('error', (error: Error) => {
    console.error('Error del servidor HTTP', error);
  });

  const shutdown = (signal: string): void => {
    console.log(`Senal ${signal} recibida, cerrando el servidor`);
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main();

// === ARCHIVO: client/src/main.tsx ===
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { OrdersPage } from './adapters/inbound/pages/orders-page';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz para montar la aplicación.');
}

createRoot(rootElement).render(
  <StrictMode>
    <OrdersPage />
  </StrictMode>,
);

// === ARCHIVO: client/package.json ===
{
  "name": "reto-react",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc --noEmit && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "@types/node": "26.6.12",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "vitest": "4.0.18"
  },
  "devDependencies": {
    "@types/react": "18.3.31",
    "@types/react-dom": "18.3.7",
    "@vitejs/plugin-react": "4.7.0",
    "typescript": "5.7.3",
    "vite": "5.4.21"
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": [
      "ES2020",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "strictPropertyInitialization": false,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "useDefineForClassFields": true,
    "types": [
      "vite/client"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "src/**/*.test.ts",
    "src/**/*.test.tsx",
    "src/**/*.spec.ts",
    "src/**/*.spec.tsx"
  ]
}

// === ARCHIVO: client/vite.config.ts ===
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()] });

// === ARCHIVO: client/index.html ===
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reto</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

// === ARCHIVO: client/src/vite-env.d.ts ===
/// <reference types="vite/client" />

// === ARCHIVO: client/src/domain/order.ts ===
/**
 * Modelo de orden que consume la interfaz de usuario.
 *
 * Es deliberadamente independiente de los DTO del transporte: la página y los
 * componentes trabajan siempre con esta forma, aunque la API cambie sus
 * nombres de campos o su formato de fechas.
 */
export interface Order {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/**
 * Verifica en tiempo de ejecución que un valor desconocido cumple el contrato
 * de Order. El adaptador HTTP puede usarlo antes de entregar datos a la UI.
 */
export function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.orderId === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    typeof candidate.quantity === 'number' &&
    Number.isFinite(candidate.quantity) &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  );
}

/** Total monetario de la orden, útil para resúmenes y confirmaciones. */
export function getOrderTotal(order: Pick<Order, 'price' | 'quantity'>): number {
  return order.price * order.quantity;
}

/**
 * Formatea una fecha ISO para presentación. Si el valor no es una fecha
 * válida se devuelve el texto original en lugar de romper el render.
 */
export function formatOrderTimestamp(value: string, locale = 'es-CO'): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/** Ordena de la más recientemente actualizada a la más antigua. */
export function compareOrdersByUpdatedAtDesc(left: Order, right: Order): number {
  const leftTime = Date.parse(left.updatedAt);
  const rightTime = Date.parse(right.updatedAt);
  const safeLeft = Number.isNaN(leftTime) ? 0 : leftTime;
  const safeRight = Number.isNaN(rightTime) ? 0 : rightTime;

  return safeRight - safeLeft;
}

// === ARCHIVO: client/src/domain/order-form-values.ts ===
import type { Order } from './order';

/**
 * Valores controlados del formulario de órdenes.
 *
 * Los campos numéricos viajan como texto mientras la persona escribe: así se
 * evita convertir cadenas vacías en cero y se conserva exactamente lo tecleado
 * cuando la API rechaza el envío. La conversión a number ocurre al construir
 * la entrada de aplicación, nunca dentro del componente visual.
 */
export interface OrderFormValues {
  name: string;
  description: string;
  price: string;
  quantity: string;
}

export interface OrderFormErrors {
  name?: string;
  description?: string;
  price?: string;
  quantity?: string;
}

export const EMPTY_ORDER_FORM_VALUES: Readonly<OrderFormValues> = Object.freeze({
  name: '',
  description: '',
  price: '',
  quantity: '',
});

export function createEmptyOrderFormValues(): OrderFormValues {
  return { ...EMPTY_ORDER_FORM_VALUES };
}

/** Precarga el formulario al editar una orden existente. */
export function orderToFormValues(order: Order): OrderFormValues {
  return {
    name: order.name,
    description: order.description,
    price: Number.isFinite(order.price) ? String(order.price) : '',
    quantity: Number.isFinite(order.quantity) ? String(order.quantity) : '',
  };
}

/**
 * Convierte un campo numérico del formulario a number.
 * Acepta coma decimal por usabilidad, pero rechaza textos parcialmente
 * numéricos como "12abc" que parseFloat interpretaría silenciosamente.
 */
export function parseOrderFormNumber(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.');

  if (normalized === '' || !/^-?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function validateOrderFormValues(values: OrderFormValues): OrderFormErrors {
  const errors: OrderFormErrors = {};
  const name = values.name.trim();
  const description = values.description.trim();

  if (name.length === 0) {
    errors.name = 'El nombre de la orden es obligatorio.';
  } else if (name.length > 80) {
    errors.name = 'El nombre no puede superar los 80 caracteres.';
  }

  if (description.length > 500) {
    errors.description = 'La descripción no puede superar los 500 caracteres.';
  }

  if (values.price.trim() === '') {
    errors.price = 'El precio es obligatorio.';
  } else {
    const price = parseOrderFormNumber(values.price);
    if (price === null) {
      errors.price = 'Ingresa un precio numérico válido.';
    } else if (price < 0) {
      errors.price = 'El precio no puede ser negativo.';
    }
  }

  if (values.quantity.trim() === '') {
    errors.quantity = 'La cantidad es obligatoria.';
  } else {
    const quantity = parseOrderFormNumber(values.quantity);
    if (quantity === null || !Number.isInteger(quantity)) {
      errors.quantity = 'Ingresa una cantidad entera válida.';
    } else if (quantity < 1) {
      errors.quantity = 'La cantidad debe ser al menos 1.';
    }
  }

  return errors;
}

// === ARCHIVO: client/src/application/models/order-inputs.ts ===
import type { Order } from '../../domain/order';
import {
  parseOrderFormNumber,
  type OrderFormValues,
} from '../../domain/order-form-values';

/**
 * Entrada tipada para crear una orden. La capa de aplicación recibe números
 * ya normalizados; los textos del formulario no cruzan esta frontera.
 */
export interface CreateOrderInput {
  name: string;
  description: string;
  price: number;
  quantity: number;
}

/**
 * Entrada parcial para actualizar una orden. Solo las propiedades presentes
 * se envían en el PUT; el resto conserva su valor en el servidor.
 */
export interface UpdateOrderInput {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
}

export class OrderInputConversionError extends Error {
  readonly field: 'price' | 'quantity';

  constructor(field: 'price' | 'quantity', message: string) {
    super(message);
    this.name = 'OrderInputConversionError';
    this.field = field;
  }
}

function toPrice(raw: string): number {
  const price = parseOrderFormNumber(raw);

  if (price === null) {
    throw new OrderInputConversionError(
      'price',
      `El valor "${raw}" no puede convertirse en un precio válido.`,
    );
  }

  return price;
}

function toQuantity(raw: string): number {
  const quantity = parseOrderFormNumber(raw);

  if (quantity === null || !Number.isInteger(quantity)) {
    throw new OrderInputConversionError(
      'quantity',
      `El valor "${raw}" no puede convertirse en una cantidad entera válida.`,
    );
  }

  return quantity;
}

/** Convierte el formulario completo en una entrada de creación. */
export function toCreateOrderInput(values: OrderFormValues): CreateOrderInput {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    price: toPrice(values.price),
    quantity: toQuantity(values.quantity),
  };
}

/**
 * Convierte el formulario en una entrada de actualización. Los campos vacíos
 * se omiten para no sobrescribir accidentalmente datos existentes; la
 * descripción sí puede enviarse vacía si el formulario la trae vacía y el
 * resto de campos está presente, permitiendo limpiar ese texto.
 */
export function toUpdateOrderInput(values: OrderFormValues): UpdateOrderInput {
  const input: UpdateOrderInput = {};
  const name = values.name.trim();
  const description = values.description.trim();

  if (name !== '') {
    input.name = name;
  }

  if (description !== '' || values.description.length > 0) {
    input.description = description;
  }

  if (values.price.trim() !== '') {
    input.price = toPrice(values.price);
  }

  if (values.quantity.trim() !== '') {
    input.quantity = toQuantity(values.quantity);
  }

  return input;
}

/**
 * Aplica una entrada parcial sobre una orden en memoria. Sirve para refrescar
 * la lista tras un PUT sin esperar un GET adicional, conservando las marcas
 * de tiempo que solo el servidor puede emitir.
 */
export function mergeOrderWithInput(order: Order, input: UpdateOrderInput): Order {
  return {
    ...order,
    name: input.name ?? order.name,
    description: input.description ?? order.description,
    price: input.price ?? order.price,
    quantity: input.quantity ?? order.quantity,
  };
}

// === ARCHIVO: client/src/application/ports/orders-gateway.ts ===
import type { Order } from '../../domain/order';
import type { CreateOrderInput, UpdateOrderInput } from '../models/order-inputs';

/**
 * Puerto de salida para la gestión de órdenes.
 *
 * La página de órdenes depende únicamente de esta interfaz: no conoce fetch,
 * URLs, DTO ni códigos HTTP. La implementación concreta vive en el adaptador
 * de infraestructura y traduce estos resultados o lanza OrdersGatewayError.
 */
export interface OrdersGateway {
  /** Devuelve las órdenes disponibles; una lista vacía es un resultado válido. */
  listOrders(): Promise<Order[]>;

  /** Obtiene una orden por su identificador o falla con error "not-found". */
  getOrder(orderId: string): Promise<Order>;

  /** Crea una orden y devuelve la representación persistida por la API. */
  createOrder(input: CreateOrderInput): Promise<Order>;

  /** Actualiza los campos presentes y devuelve la orden actualizada. */
  updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order>;

  /** Elimina la orden. La API responde 204, por eso no hay valor de retorno. */
  deleteOrder(orderId: string): Promise<void>;
}

export class InvalidOrderIdError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidOrderIdError';
  }
}

/**
 * Normaliza y valida un identificador antes de invocar el gateway. Evita
 * peticiones con rutas mal formadas como /orders/ cuando el estado de la
 * página todavía no tiene una orden seleccionada.
 */
export function requireOrderId(orderId: string): string {
  const normalized = orderId.trim();

  if (normalized.length === 0) {
    throw new InvalidOrderIdError(
      'Se requiere un identificador de orden no vacío para completar la operación.',
    );
  }

  return normalized;
}

// === ARCHIVO: client/src/application/errors/orders-gateway-error.ts ===
/**
 * Error funcional normalizado que la interfaz puede presentar sin conocer
 * detalles de HTTP. Los adaptadores traducen sus fallos técnicos a esta forma.
 */
export type OrdersGatewayErrorKind =
  | 'validation'
  | 'not-found'
  | 'network'
  | 'timeout'
  | 'server'
  | 'unknown';

export interface OrdersGatewayErrorParams {
  kind: OrdersGatewayErrorKind;
  message: string;
  code?: string | null;
  status?: number | null;
  orderId?: string | null;
  fieldErrors?: Readonly<Record<string, string>>;
  cause?: unknown;
}

export class OrdersGatewayError extends Error {
  readonly kind: OrdersGatewayErrorKind;
  readonly code: string | null;
  readonly status: number | null;
  readonly orderId: string | null;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly cause: unknown;

  constructor(params: OrdersGatewayErrorParams) {
    super(params.message);
    this.name = 'OrdersGatewayError';
    this.kind = params.kind;
    this.code = params.code ?? null;
    this.status = params.status ?? null;
    this.orderId = params.orderId ?? null;
    this.fieldErrors = params.fieldErrors ?? {};
    this.cause = params.cause;
  }

  static validation(
    message: string,
    options: {
      code?: string | null;
      status?: number | null;
      fieldErrors?: Readonly<Record<string, string>>;
      cause?: unknown;
    } = {},
  ): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'validation', message, ...options });
  }

  static notFound(orderId: string, message?: string): OrdersGatewayError {
    return new OrdersGatewayError({
      kind: 'not-found',
      orderId,
      message: message ?? `La orden "${orderId}" no existe o ya fue eliminada.`,
    });
  }

  static network(message: string, cause?: unknown): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'network', message, cause });
  }

  static timeout(message: string, cause?: unknown): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'timeout', message, cause });
  }

  static server(
    message: string,
    status: number | null = null,
    cause?: unknown,
  ): OrdersGatewayError {
    return new OrdersGatewayError({ kind: 'server', message, status, cause });
  }

  /**
   * Último recurso para errores no tipados. Conserva el mensaje original si
   * es legible y marca el fallo como no reintentable por defecto.
   */
  static fromUnknown(
    error: unknown,
    fallbackMessage = 'Ocurrió un error inesperado al gestionar las órdenes.',
  ): OrdersGatewayError {
    if (error instanceof OrdersGatewayError) {
      return error;
    }

    if (error instanceof Error) {
      return new OrdersGatewayError({
        kind: 'unknown',
        message: error.message.length > 0 ? error.message : fallbackMessage,
        cause: error,
      });
    }

    return new OrdersGatewayError({
      kind: 'unknown',
      message: fallbackMessage,
      cause: error,
    });
  }

  /** Indica si tiene sentido ofrecer un reintento sin cambiar los datos. */
  get isRetryable(): boolean {
    return this.kind === 'network' || this.kind === 'timeout' || this.kind === 'server';
  }

  /** Mensaje seguro para mostrar en la interfaz. */
  get userMessage(): string {
    switch (this.kind) {
      case 'validation':
        return this.message;
      case 'not-found':
        return this.message;
      case 'network':
        return 'No fue posible contactar la API. Verifica tu conexión e inténtalo de nuevo.';
      case 'timeout':
        return 'La API tardó demasiado en responder. Inténtalo de nuevo.';
      case 'server':
        return 'La API no pudo completar la operación. Inténtalo más tarde.';
      default:
        return this.message.length > 0
          ? this.message
          : 'Ocurrió un error inesperado al gestionar las órdenes.';
    }
  }
}

export function isOrdersGatewayError(value: unknown): value is OrdersGatewayError {
  return value instanceof OrdersGatewayError;
}

export function toOrdersGatewayError(
  error: unknown,
  fallbackMessage?: string,
): OrdersGatewayError {
  return OrdersGatewayError.fromUnknown(error, fallbackMessage);
}

// === ARCHIVO: client/src/infrastructure/http/http-client.ts ===
/**
 * Cliente HTTP mínimo basado en fetch para los adaptadores de salida.
 *
 * Es inyectable en tres puntos: URL base, implementación de fetch y cabeceras
 * por defecto. Así el adaptador de órdenes se prueba sin red real y el
 * navegador nunca necesita credenciales: solo la URL pública de la API.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type HttpTransportErrorKind =
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'http'
  | 'invalid-response';

export interface HttpRequestOptions {
  readonly headers?: Readonly<Record<string, string>>;
  readonly query?: Readonly<Record<string, string | number | boolean | null | undefined>>;
  readonly signal?: AbortSignal;
}

export interface HttpClientConfig {
  readonly baseUrl: string;
  readonly fetchImplementation?: typeof fetch;
  readonly defaultHeaders?: Readonly<Record<string, string>>;
  readonly timeoutMs?: number;
}

export interface HttpTransportErrorParams {
  kind: HttpTransportErrorKind;
  method: HttpMethod;
  url: string;
  message: string;
  status?: number | null;
  apiCode?: string | null;
  responseBody?: unknown;
  cause?: unknown;
}

interface ApiErrorPayload {
  code: string;
  message: string;
}

/** Error de transporte con toda la información necesaria para mapearlo. */
export class HttpTransportError extends Error {
  readonly kind: HttpTransportErrorKind;
  readonly method: HttpMethod;
  readonly url: string;
  readonly status: number | null;
  readonly apiCode: string | null;
  readonly responseBody: unknown;
  readonly cause: unknown;

  constructor(params: HttpTransportErrorParams) {
    super(params.message);
    this.name = 'HttpTransportError';
    this.kind = params.kind;
    this.method = params.method;
    this.url = params.url;
    this.status = params.status ?? null;
    this.apiCode = params.apiCode ?? null;
    this.responseBody = params.responseBody;
    this.cause = params.cause;
  }

  get isNetworkFailure(): boolean {
    return this.kind === 'network' || this.kind === 'timeout';
  }
}

/** Alias semántico del error de transporte para los adaptadores que lo capturan. */
export type HttpClientError = HttpTransportError;

export interface HttpClient {
  request<TResponse>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  post<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  put<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  patch<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  delete(path: string, options?: HttpRequestOptions): Promise<void>;
}

interface AbortContext {
  readonly signal: AbortSignal;
  readonly cancel: () => void;
  readonly didTimeout: () => boolean;
}

const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_API_BASE_URL = 'http://localhost:3000';

export class FetchHttpClient implements HttpClient {
  private readonly baseUrl: string;
  private readonly fetchImplementation: typeof fetch;
  private readonly defaultHeaders: Readonly<Record<string, string>>;
  private readonly timeoutMs: number;

  constructor(config: HttpClientConfig) {
    const baseUrl = config.baseUrl.trim();

    if (baseUrl.length === 0) {
      throw new Error('La URL base del cliente HTTP no puede estar vacía.');
    }

    const fetchCandidate =
      config.fetchImplementation ??
      (typeof globalThis.fetch === 'function'
        ? globalThis.fetch.bind(globalThis)
        : undefined);

    if (fetchCandidate === undefined) {
      throw new Error(
        'No hay una implementación de fetch disponible. Inyecta fetchImplementation en el cliente HTTP.',
      );
    }

    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.fetchImplementation = fetchCandidate;
    this.defaultHeaders = {
      Accept: 'application/json',
      ...config.defaultHeaders,
    };
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  async request<TResponse>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    const url = this.buildUrl(path, options.query);
    const headers: Record<string, string> = {
      ...this.defaultHeaders,
      ...options.headers,
    };
    const init: RequestInit = { method, headers };

    if (body !== undefined && method !== 'GET' && method !== 'DELETE') {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
      init.body = JSON.stringify(body);
    }

    const abortContext = this.createAbortContext(options.signal);
    init.signal = abortContext.signal;

    let response: Response;

    try {
      response = await this.fetchImplementation(url, init);
    } catch (error) {
      throw this.toTransportError(error, method, url, abortContext.didTimeout());
    } finally {
      abortContext.cancel();
    }

    return this.parseResponse<TResponse>(response, method, url);
  }

  post<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('POST', path, body, options);
  }

  put<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PUT', path, body, options);
  }

  patch<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PATCH', path, body, options);
  }

  async delete(path: string, options?: HttpRequestOptions): Promise<void> {
    await this.request<void>('DELETE', path, undefined, options);
  }

  private buildUrl(
    path: string,
    query?: HttpRequestOptions['query'],
  ): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${normalizedPath}`);

    if (query !== undefined) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    return url.toString();
  }

  private createAbortContext(externalSignal?: AbortSignal): AbortContext {
    const controller = new AbortController();
    let timedOut = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (this.timeoutMs > 0) {
      timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, this.timeoutMs);
    }

    const onExternalAbort = () => controller.abort();

    if (externalSignal !== undefined) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    return {
      signal: controller.signal,
      cancel: () => {
        if (timeoutId !== undefined) {
          clearTimeout(timeoutId);
        }
        externalSignal?.removeEventListener('abort', onExternalAbort);
      },
      didTimeout: () => timedOut,
    };
  }

  private toTransportError(
    error: unknown,
    method: HttpMethod,
    url: string,
    didTimeout: boolean,
  ): HttpTransportError {
    if (error instanceof HttpTransportError) {
      return error;
    }

    if (didTimeout) {
      return new HttpTransportError({
        kind: 'timeout',
        method,
        url,
        message: `La solicitud ${method} ${url} superó el tiempo de espera de ${this.timeoutMs} ms.`,
        cause: error,
      });
    }

    if (error instanceof Error && error.name === 'AbortError') {
      return new HttpTransportError({
        kind: 'aborted',
        method,
        url,
        message: `La solicitud ${method} ${url} fue cancelada antes de completarse.`,
        cause: error,
      });
    }

    const detail = error instanceof Error ? error.message : 'fallo de red desconocido';

    return new HttpTransportError({
      kind: 'network',
      method,
      url,
      message: `No fue posible ejecutar ${method} ${url}: ${detail}.`,
      cause: error,
    });
  }

  private async parseResponse<TResponse>(
    response: Response,
    method: HttpMethod,
    url: string,
  ): Promise<TResponse> {
    if (response.status === 204) {
      return undefined as TResponse;
    }

    let rawBody: string;

    try {
      rawBody = await response.text();
    } catch (error) {
      throw new HttpTransportError({
        kind: 'network',
        method,
        url,
        status: response.status,
        message: `La respuesta de ${method} ${url} se interrumpió mientras se leía.`,
        cause: error,
      });
    }

    const parsedBody = this.parseBody(rawBody, response, method, url);

    if (!response.ok) {
      const apiError = this.extractApiError(parsedBody);

      throw new HttpTransportError({
        kind: 'http',
        method,
        url,
        status: response.status,
        apiCode: apiError?.code ?? null,
        responseBody: parsedBody,
        message:
          apiError?.message ??
          `La API respondió ${response.status} ${response.statusText} para ${method} ${url}.`,
      });
    }

    return parsedBody as TResponse;
  }

  private parseBody(
    rawBody: string,
    response: Response,
    method: HttpMethod,
    url: string,
  ): unknown {
    if (rawBody.trim() === '') {
      return undefined;
    }

    try {
      return JSON.parse(rawBody) as unknown;
    } catch (error) {
      if (response.ok) {
        throw new HttpTransportError({
          kind: 'invalid-response',
          method,
          url,
          status: response.status,
          responseBody: rawBody,
          message: `La API devolvió un cuerpo JSON inválido para ${method} ${url}.`,
          cause: error,
        });
      }

      return rawBody;
    }
  }

  private extractApiError(body: unknown): ApiErrorPayload | null {
    if (typeof body !== 'object' || body === null) {
      return null;
    }

    const candidate = body as Record<string, unknown>;

    if (typeof candidate.message !== 'string') {
      return null;
    }

    return {
      code: typeof candidate.code === 'string' ? candidate.code : 'UNKNOWN_API_ERROR',
      message: candidate.message,
    };
  }
}

/** Lee únicamente la URL pública configurada para el bundle del navegador. */
export function resolveApiBaseUrl(fallback: string = DEFAULT_API_BASE_URL): string {
  const configured = import.meta.env?.VITE_API_BASE_URL as string | undefined;

  if (typeof configured === 'string' && configured.trim() !== '') {
    return configured.trim();
  }

  return fallback;
}

/** Fábrica usada por el composition root del cliente React. */
export function createHttpClient(
  overrides: Partial<HttpClientConfig> = {},
): HttpClient {
  const baseUrl =
    typeof overrides.baseUrl === 'string' && overrides.baseUrl.trim() !== ''
      ? overrides.baseUrl
      : resolveApiBaseUrl();

  return new FetchHttpClient({ ...overrides, baseUrl });
}

// === ARCHIVO: client/src/adapters/outbound/http/orders-api-client.ts ===
import type { Order } from '../../../domain/order';
import { OrdersGatewayError } from '../../../application/errors/orders-gateway-error';
import type { CreateOrderInput, UpdateOrderInput } from '../../../application/models/order-inputs';
import { requireOrderId } from '../../../application/ports/orders-gateway';
import type { OrdersGateway } from '../../../application/ports/orders-gateway';
import type { HttpClient, HttpClientError } from '../../../infrastructure/http/http-client';
import type { OrderDto, OrderListDto } from './order-dto';

interface OrderPayload {
  orderId: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

interface OrderListPayload {
  orders: OrderPayload[];
  count: number;
}

interface ApiErrorPayload {
  code: string | null;
  message: string;
}

interface HttpErrorSnapshot {
  status: number | null;
  apiCode: string | null;
  responseBody: unknown;
  message: string;
}

interface UpdateOrderPayload {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOrderPayload(value: unknown): value is OrderPayload {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.orderId === 'string' &&
    value.orderId.trim().length > 0 &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

function isOrderListPayload(value: unknown): value is OrderListPayload {
  if (!isRecord(value) || !Array.isArray(value.orders)) {
    return false;
  }

  return (
    typeof value.count === 'number' &&
    Number.isFinite(value.count) &&
    value.count >= 0
  );
}

function isOrderDto(value: unknown): value is OrderDto {
  return isOrderPayload(value);
}

function isOrderListDto(value: unknown): value is OrderListDto {
  return isOrderListPayload(value);
}

function isHttpClientFailure(value: unknown): value is HttpClientError {
  return isRecord(value) && 'status' in value && 'responseBody' in value;
}

function readHttpErrorSnapshot(error: HttpClientError): HttpErrorSnapshot {
  const candidate = error as unknown as Record<string, unknown>;

  return {
    status: typeof candidate.status === 'number' ? candidate.status : null,
    apiCode: typeof candidate.apiCode === 'string' ? candidate.apiCode : null,
    responseBody: candidate.responseBody,
    message:
      typeof candidate.message === 'string' && candidate.message.trim().length > 0
        ? candidate.message
        : 'Error de comunicación con el servicio de órdenes.',
  };
}

function readApiError(body: unknown): ApiErrorPayload | null {
  if (!isRecord(body)) {
    return null;
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (message.length === 0) {
    return null;
  }

  return {
    code: typeof body.code === 'string' ? body.code : null,
    message,
  };
}

function invalidResponseError(detail: string, cause?: unknown): OrdersGatewayError {
  return new OrdersGatewayError({
    kind: 'invalid-response',
    message: `El servicio de órdenes devolvió una respuesta inválida: ${detail}`,
    code: 'INVALID_RESPONSE',
    status: null,
    cause,
  });
}

function toOrder(payload: OrderPayload): Order {
  return {
    orderId: payload.orderId,
    name: payload.name,
    description: payload.description,
    price: payload.price,
    quantity: payload.quantity,
    createdAt: payload.createdAt,
    updatedAt: payload.updatedAt,
  };
}

function parseOrderResponse(payload: unknown): Order {
  if (!isOrderDto(payload) || !isOrderPayload(payload)) {
    throw invalidResponseError('se esperaba una orden completa.');
  }

  return toOrder(payload);
}

function parseOrderListResponse(payload: unknown): Order[] {
  if (!isOrderListDto(payload) || !isOrderListPayload(payload)) {
    throw invalidResponseError('se esperaba un listado con orders y count.');
  }

  return payload.orders.map((order) => {
    if (!isOrderPayload(order)) {
      throw invalidResponseError('el listado contiene una orden incompleta.');
    }

    return toOrder(order);
  });
}

function buildUpdatePayload(input: UpdateOrderInput): UpdateOrderPayload {
  const payload: UpdateOrderPayload = {};

  if (input.name !== undefined) {
    payload.name = input.name;
  }
  if (input.description !== undefined) {
    payload.description = input.description;
  }
  if (input.price !== undefined) {
    payload.price = input.price;
  }
  if (input.quantity !== undefined) {
    payload.quantity = input.quantity;
  }

  return payload;
}

/**
 * Adaptador HTTP del puerto OrdersGateway.
 *
 * Mantiene el contrato de la API fuera del dominio de la interfaz: valida los
 * DTO recibidos, traduce los errores funcionales y nunca expone excepciones
 * crudas de fetch, AbortController o del cliente HTTP.
 */
export class OrdersApiClient implements OrdersGateway {
  private readonly baseUrl: string;
  private readonly http: HttpClient;

  constructor(baseUrl: string, http: HttpClient) {
    this.baseUrl = baseUrl;
    this.http = http;
  }

  async listOrders(): Promise<Order[]> {
    return this.list();
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.get(orderId);
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    return this.create(input);
  }

  async updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order> {
    return this.update(orderId, input);
  }

  async deleteOrder(orderId: string): Promise<void> {
    return this.remove(orderId);
  }

  async list(): Promise<Order[]> {
    try {
      const payload: unknown = await this.http.get(this.endpoint('/orders'));
      return parseOrderListResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, null, 'No fue posible consultar las órdenes.');
    }
  }

  async get(orderId: string): Promise<Order> {
    const id = requireOrderId(orderId);

    try {
      const payload: unknown = await this.http.get(this.orderEndpoint(id));
      return parseOrderResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, id, 'No fue posible consultar la orden solicitada.');
    }
  }

  async create(input: CreateOrderInput): Promise<Order> {
    const body = {
      name: input.name,
      description: input.description,
      price: input.price,
      quantity: input.quantity,
    };

    try {
      const payload: unknown = await this.http.post(this.endpoint('/orders'), body);
      return parseOrderResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, null, 'No fue posible crear la orden.');
    }
  }

  async update(orderId: string, input: UpdateOrderInput): Promise<Order> {
    const id = requireOrderId(orderId);
    const body = buildUpdatePayload(input);

    try {
      const payload: unknown = await this.http.put(this.orderEndpoint(id), body);
      return parseOrderResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, id, 'No fue posible actualizar la orden.');
    }
  }

  async remove(orderId: string): Promise<void> {
    const id = requireOrderId(orderId);

    try {
      await this.http.delete(this.orderEndpoint(id));
    } catch (error) {
      throw this.normalizeError(error, id, 'No fue posible eliminar la orden.');
    }
  }

  private endpoint(path: string): string {
    const normalizedBase = this.baseUrl.trim().replace(/\/+$/, '');
    return normalizedBase.length === 0 ? path : `${normalizedBase}${path}`;
  }

  private orderEndpoint(orderId: string): string {
    return this.endpoint(`/orders/${encodeURIComponent(orderId)}`);
  }

  private normalizeError(
    error: unknown,
    orderId: string | null,
    fallbackMessage: string,
  ): OrdersGatewayError {
    if (error instanceof OrdersGatewayError) {
      return error;
    }

    if (isHttpClientFailure(error)) {
      const snapshot = readHttpErrorSnapshot(error);
      const apiError = readApiError(snapshot.responseBody);

      if (snapshot.status === 400) {
        return new OrdersGatewayError({
          kind: 'validation',
          message: apiError?.message ?? 'La orden no cumple las reglas de validación.',
          code: apiError?.code ?? snapshot.apiCode,
          status: snapshot.status,
          orderId,
          cause: error,
        });
      }

      if (snapshot.status === 404) {
        return OrdersGatewayError.notFound(
          orderId ?? '',
          apiError?.message ?? 'La orden solicitada no existe.',
        );
      }

      if (snapshot.status === null) {
        return OrdersGatewayError.network(
          'No fue posible conectar con el servicio de órdenes. Verifica tu conexión e inténtalo de nuevo.',
          error,
        );
      }

      return OrdersGatewayError.server(
        apiError?.message ?? `El servicio de órdenes no pudo completar la operación (HTTP ${snapshot.status}).`,
        snapshot.status,
        error,
      );
    }

    if (error instanceof TypeError) {
      return OrdersGatewayError.network(
        'No fue posible conectar con el servicio de órdenes. Verifica tu conexión e inténtalo de nuevo.',
        error,
      );
    }

    return OrdersGatewayError.fromUnknown(error, fallbackMessage);
  }
}

// === ARCHIVO: client/src/adapters/inbound/pages/orders-page.tsx ===
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { OrdersGatewayError } from '../../../application/errors/orders-gateway-error';
import type { CreateOrderInput, UpdateOrderInput } from '../../../application/models/order-inputs';
import type { OrdersGateway } from '../../../application/ports/orders-gateway';
import type { Order } from '../../../domain/order';
import type { OrderFormValues } from '../../../domain/order-form-values';

type LoadStatus = 'loading' | 'ready' | 'error';
type PendingMutation = 'create' | 'update' | 'delete';

interface OrderFormStateErrors {
  name?: string;
  description?: string;
  price?: string;
  quantity?: string;
}

const EMPTY_FORM: OrderFormValues = {
  name: '',
  description: '',
  price: '',
  quantity: '',
};

const MAX_DESCRIPTION_LENGTH = 500;
const MAX_NAME_LENGTH = 120;

function parseDecimal(rawValue: string): number | null {
  const normalized = rawValue.trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

function validateForm(values: OrderFormValues): OrderFormStateErrors {
  const errors: OrderFormStateErrors = {};
  const name = values.name.trim();
  const description = values.description.trim();

  if (name.length === 0) {
    errors.name = 'El nombre es obligatorio.';
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = 'El nombre no puede superar ' + MAX_NAME_LENGTH + ' caracteres.';
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = 'La descripción no puede superar ' + MAX_DESCRIPTION_LENGTH + ' caracteres.';
  }

  if (values.price.trim().length === 0) {
    errors.price = 'El precio es obligatorio.';
  } else {
    const price = parseDecimal(values.price);
    if (price === null) {
      errors.price = 'El precio debe ser un número válido.';
    } else if (price < 0) {
      errors.price = 'El precio no puede ser negativo.';
    }
  }

  if (values.quantity.trim().length === 0) {
    errors.quantity = 'La cantidad es obligatoria.';
  } else {
    const quantity = parseDecimal(values.quantity);
    if (quantity === null) {
      errors.quantity = 'La cantidad debe ser un número válido.';
    } else if (!Number.isInteger(quantity) || quantity <= 0) {
      errors.quantity = 'La cantidad debe ser un número entero mayor que cero.';
    }
  }

  return errors;
}

function hasFormErrors(errors: OrderFormStateErrors): boolean {
  return [errors.name, errors.description, errors.price, errors.quantity].some(
    (message) => message !== undefined,
  );
}

function toTimestamp(value: string): number {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function sortOrders(orders: readonly Order[]): Order[] {
  return [...orders].sort(
    (left, right) => toTimestamp(right.updatedAt) - toTimestamp(left.updatedAt),
  );
}

function describeError(error: unknown, fallbackMessage: string): string {
  if (error instanceof OrdersGatewayError) {
    return error.userMessage;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallbackMessage;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
}

function buildCreateInput(values: OrderFormValues): CreateOrderInput {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    price: parseDecimal(values.price) ?? 0,
    quantity: parseDecimal(values.quantity) ?? 0,
  };
}

function buildUpdateInput(values: OrderFormValues): UpdateOrderInput {
  const input: UpdateOrderInput = {
    name: values.name.trim(),
    description: values.description.trim(),
  };
  const price = parseDecimal(values.price);
  const quantity = parseDecimal(values.quantity);
  if (price !== null) {
    input.price = price;
  }
  if (quantity !== null) {
    input.quantity = quantity;
  }
  return input;
}

export function OrdersPage(props: { gateway: OrdersGateway }): JSX.Element {
  const { gateway } = props;
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [formValues, setFormValues] = useState<OrderFormValues>({ ...EMPTY_FORM });
  const [formErrors, setFormErrors] = useState<OrderFormStateErrors>({});
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [pendingMutation, setPendingMutation] = useState<PendingMutation | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(null);
  const mutationLockRef = useRef<PendingMutation | null>(null);

  useEffect(() => {
    let active = true;
    setLoadStatus('loading');
    setLoadError(null);

    gateway.listOrders().then(
      (result) => {
        if (!active) {
          return;
        }
        setOrders(sortOrders(result));
        setLoadStatus('ready');
      },
      (error: unknown) => {
        if (!active) {
          return;
        }
        setLoadError(describeError(error, 'No fue posible cargar las órdenes.'));
        setLoadStatus('error');
      },
    );

    return () => {
      active = false;
    };
  }, [gateway, reloadToken]);

  function resetForm(): void {
    setFormValues({ ...EMPTY_FORM });
    setFormErrors({});
    setEditingOrderId(null);
  }

  function beginMutation(kind: PendingMutation): boolean {
    if (mutationLockRef.current !== null) {
      return false;
    }
    mutationLockRef.current = kind;
    setPendingMutation(kind);
    setMutationError(null);
    setSuccessMessage(null);
    return true;
  }

  function finishMutation(): void {
    mutationLockRef.current = null;
    setPendingMutation(null);
  }

  function handleRetryLoad(): void {
    setReloadToken((token) => token + 1);
  }

  function handleFieldChange(
    field: keyof OrderFormValues,
  ): (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void {
    return (event) => {
      const value = event.target.value;
      setFormValues((current) => ({ ...current, [field]: value }));
      setFormErrors((current) => {
        if (current[field] === undefined) {
          return current;
        }
        return { ...current, [field]: undefined };
      });
    };
  }

  async function submitCreate(): Promise<void> {
    if (!beginMutation('create')) {
      return;
    }
    try {
      const created = await gateway.createOrder(buildCreateInput(formValues));
      setOrders((current) =>
        sortOrders([...current.filter((order) => order.orderId !== created.orderId), created]),
      );
      setSuccessMessage('La orden se creó correctamente.');
      resetForm();
    } catch (error) {
      setMutationError(describeError(error, 'No fue posible crear la orden. Intenta de nuevo.'));
    } finally {
      finishMutation();
    }
  }

  async function submitUpdate(orderId: string): Promise<void> {
    if (!beginMutation('update')) {
      return;
    }
    try {
      const updated = await gateway.updateOrder(orderId, buildUpdateInput(formValues));
      setOrders((current) => {
        const exists = current.some((order) => order.orderId === updated.orderId);
        const next = exists
          ? current.map((order) => (order.orderId === updated.orderId ? updated : order))
          : [...current, updated];
        return sortOrders(next);
      });
      setSuccessMessage('La orden se actualizó correctamente.');
      resetForm();
    } catch (error) {
      setMutationError(
        describeError(error, 'No fue posible actualizar la orden. Intenta de nuevo.'),
      );
    } finally {
      finishMutation();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (mutationLockRef.current !== null) {
      return;
    }

    const errors = validateForm(formValues);
    setFormErrors(errors);

    if (hasFormErrors(errors)) {
      setSuccessMessage(null);
      return;
    }

    if (editingOrderId !== null) {
      await submitUpdate(editingOrderId);
      return;
    }

    await submitCreate();
  }

  function handleEdit(order: Order): void {
    if (mutationLockRef.current !== null) {
      return;
    }
    setEditingOrderId(order.orderId);
    setFormValues({
      name: order.name,
      description: order.description,
      price: String(order.price),
      quantity: String(order.quantity),
    });
    setFormErrors({});
    setMutationError(null);
    setSuccessMessage(null);
    setDeleteCandidateId(null);
  }

  function handleCancelEdit(): void {
    resetForm();
  }

  function handleRequestDelete(orderId: string): void {
    if (mutationLockRef.current !== null) {
      return;
    }
    setDeleteCandidateId(orderId);
    setMutationError(null);
    setSuccessMessage(null);
  }

  function handleCancelDelete(): void {
    setDeleteCandidateId(null);
  }

  async function handleConfirmDelete(orderId: string): Promise<void> {
    if (!beginMutation('delete')) {
      return;
    }
    try {
      await gateway.deleteOrder(orderId);
      setOrders((current) => current.filter((order) => order.orderId !== orderId));
      if (editingOrderId === orderId) {
        resetForm();
      }
      setSuccessMessage('La orden se eliminó correctamente.');
    } catch (error) {
      setMutationError(describeError(error, 'No fue posible eliminar la orden. Intenta de nuevo.'));
    } finally {
      setDeleteCandidateId(null);
      finishMutation();
    }
  }

  const isMutating = pendingMutation !== null;
  const isEditing = editingOrderId !== null;
  const submitLabel =
    pendingMutation === 'create'
      ? 'Creando…'
      : pendingMutation === 'update'
        ? 'Guardando…'
        : isEditing
          ? 'Guardar cambios'
          : 'Crear orden';

  return (
    <main className="orders-page">
      <header className="page-header">
        <h1>Gestión de órdenes</h1>
        <p>Consulta, crea, edita y elimina las órdenes registradas en la plataforma.</p>
      </header>

      <section aria-labelledby="orders-list-title" className="orders-section">
        <div className="section-heading">
          <h2 id="orders-list-title">Órdenes</h2>
          {loadStatus === 'ready' && orders.length > 0 && (
            <p className="orders-count">
              {orders.length === 1 ? '1 orden registrada' : orders.length + ' órdenes registradas'}
            </p>
          )}
        </div>

        {loadStatus === 'loading' && (
          <p className="loading-state" role="status">
            Cargando órdenes…
          </p>
        )}

        {loadStatus === 'error' && (
          <div className="alert alert-error" role="alert">
            <p>{loadError ?? 'No fue posible cargar las órdenes.'}</p>
            <button type="button" onClick={handleRetryLoad}>
              Reintentar
            </button>
          </div>
        )}

        {loadStatus === 'ready' && orders.length === 0 && (
          <p className="empty-state">No hay órdenes registradas. Crea la primera con el formulario.</p>
        )}

        {loadStatus === 'ready' && orders.length > 0 && (
          <ul className="orders-list">
            {orders.map((order) => (
              <li key={order.orderId} className="order-card">
                <article aria-label={'Orden ' + order.name}>
                  <h3>{order.name}</h3>
                  <p className="order-description">
                    {order.description.trim().length > 0 ? order.description : 'Sin descripción'}
                  </p>
                  <dl className="order-details">
                    <div>
                      <dt>Precio</dt>
                      <dd>{formatMoney(order.price)}</dd>
                    </div>
                    <div>
                      <dt>Cantidad</dt>
                      <dd>{order.quantity}</dd>
                    </div>
                    <div>
                      <dt>Total</dt>
                      <dd>{formatMoney(order.price * order.quantity)}</dd>
                    </div>
                    <div>
                      <dt>Actualizada</dt>
                      <dd>{formatDateTime(order.updatedAt)}</dd>
                    </div>
                  </dl>

                  {deleteCandidateId === order.orderId ? (
                    <div
                      className="confirm-delete"
                      role="group"
                      aria-label={'Confirmar eliminación de ' + order.name}
                    >
                      <p>
                        ¿Eliminar la orden «{order.name}»? Esta acción no se puede deshacer.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          void handleConfirmDelete(order.orderId);
                        }}
                        disabled={isMutating}
                      >
                        {pendingMutation === 'delete' ? 'Eliminando…' : 'Confirmar eliminación'}
                      </button>
                      <button type="button" onClick={handleCancelDelete} disabled={isMutating}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="order-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(order)}
                        disabled={isMutating}
                        aria-label={'Editar orden ' + order.name}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestDelete(order.orderId)}
                        disabled={isMutating}
                        aria-label={'Eliminar orden ' + order.name}
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="order-form-title" className="order-form-section">
        <h2 id="order-form-title">{isEditing ? 'Editar orden' : 'Nueva orden'}</h2>

        {mutationError !== null && (
          <div className="alert alert-error" role="alert">
            <p>{mutationError}</p>
          </div>
        )}

        {successMessage !== null && (
          <p className="alert alert-success" role="status">
            {successMessage}
          </p>
        )}

        <form
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          noValidate
          aria-busy={isMutating}
        >
          <div className="form-field">
            <label htmlFor="order-name">Nombre</label>
            <input
              id="order-name"
              name="name"
              type="text"
              value={formValues.name}
              onChange={handleFieldChange('name')}
              disabled={isMutating}
              required
              aria-invalid={formErrors.name !== undefined}
              aria-describedby={formErrors.name !== undefined ? 'order-name-error' : undefined}
            />
            {formErrors.name !== undefined && (
              <p id="order-name-error" className="field-error">
                {formErrors.name}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="order-description">Descripción</label>
            <textarea
              id="order-description"
              name="description"
              rows={3}
              value={formValues.description}
              onChange={handleFieldChange('description')}
              disabled={isMutating}
              aria-invalid={formErrors.description !== undefined}
              aria-describedby={
                formErrors.description !== undefined ? 'order-description-error' : undefined
              }
            />
            {formErrors.description !== undefined && (
              <p id="order-description-error" className="field-error">
                {formErrors.description}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="order-price">Precio</label>
            <input
              id="order-price"
              name="price"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={formValues.price}
              onChange={handleFieldChange('price')}
              disabled={isMutating}
              required
              aria-invalid={formErrors.price !== undefined}
              aria-describedby={formErrors.price !== undefined ? 'order-price-error' : undefined}
            />
            {formErrors.price !== undefined && (
              <p id="order-price-error" className="field-error">
                {formErrors.price}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="order-quantity">Cantidad</label>
            <input
              id="order-quantity"
              name="quantity"
              type="text"
              inputMode="numeric"
              placeholder="1"
              value={formValues.quantity}
              onChange={handleFieldChange('quantity')}
              disabled={isMutating}
              required
              aria-invalid={formErrors.quantity !== undefined}
              aria-describedby={
                formErrors.quantity !== undefined ? 'order-quantity-error' : undefined
              }
            />
            {formErrors.quantity !== undefined && (
              <p id="order-quantity-error" className="field-error">
                {formErrors.quantity}
              </p>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" disabled={isMutating}>
              {submitLabel}
            </button>
            {isEditing && (
              <button type="button" onClick={handleCancelEdit} disabled={isMutating}>
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>
    </main>
  );
}

// === ARCHIVO: client/src/adapters/outbound/http/order-dto.ts ===
/**
 * Representación de una orden tal como la devuelve la API HTTP.
 *
 * Este tipo pertenece exclusivamente al adaptador de salida: no contiene
 * comportamiento de dominio y debe mapearse antes de exponerse a la interfaz.
 * Las fechas permanecen como cadenas porque ese es su formato de transporte.
 */
export interface OrderDto {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/**
 * Envoltorio de transporte para el listado de órdenes.
 *
 * La colección viaja junto con el total informado por el servicio para que el
 * adaptador pueda validar la respuesta completa antes de convertirla al
 * modelo de dominio.
 */
export interface OrderListDto {
  readonly orders: OrderDto[];
  readonly count: number;
}

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/modules/orders-table/main.tf ===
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

// === ARCHIVO: infra/modules/orders-table/variables.tf ===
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

// === ARCHIVO: infra/modules/orders-table/outputs.tf ===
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

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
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

// === ARCHIVO: infra/variables.tf ===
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

// === ARCHIVO: infra/terraform.tfvars ===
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

// === ARCHIVO: infra/README.md ===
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

// === ARCHIVO: infra/modules/orders-table/iam.tf ===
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

// === ARCHIVO: infra/main.tf ===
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

// === ARCHIVO: infra/outputs.tf ===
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

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders` (pk `id`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders" "id"

```
