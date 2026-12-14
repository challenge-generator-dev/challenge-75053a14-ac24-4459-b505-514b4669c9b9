# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de operaciones CRUD de ordenes en DynamoDB**.

| | |
|---|---|
| Tema | Persistir ordenes en DynamoDB desde la interfaz |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / Express 4 con AWS SDK for JavaScript v3 |
| Patron arquitectonico | Arquitectura hexagonal con puertos y adaptadores: casos de uso en el núcleo, API HTTP como adaptador de entrada y DynamoDB como adaptador de salida |
| Tiempo estimado | 10 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1190.0
- @aws-sdk/lib-dynamodb 3.1190.0
- @types/cors 2.8.19
- @types/supertest 7.2.1
- dotenv 18.0.10
- express 4.22.3
- tsx 4.23.16
- vitest 5.1.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de la estructura de la base de datos**: Tabla de ordenes declarada en la infraestructura Terraform versionada de apoyo y verificador de estado y esquema implementado en el componente api.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/adapters/outbound/dynamodb/orders-table-verifier.ts` — La pieza p1 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de la estructura de la base de datos | verificacion de infraestructura desde un adaptador de salida | `api/src/adapters/outbound/dynamodb/orders-table-verifier.ts:OrdersTableVerifier` | El verificador reconoce una tabla activa y compatible, y distingue tablas ausentes, incompatibles, no disponibles o aun no activas.; La definicion Terraform de la tabla queda versionada con el mismo esquema de claves que valida la aplicacion.; La verificacion automatizada de p1 no necesita una instancia real de DynamoDB. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |

Fases retiradas de este reto: f2 — owner-incomplete; f3 — no-acceptance-profile.

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (3)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `client/src/adapters/outbound/http/orders-api-client.ts` — `HttpClient.get`
      Se invoca `get` sobre `HttpClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/adapters/outbound/http/orders-api-client.ts` — `HttpClient.post`
      Se invoca `post` sobre `HttpClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/adapters/outbound/http/orders-api-client.ts` — `HttpClient.put`
      Se invoca `put` sobre `HttpClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (54)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/config/environment.ts`
- `api/src/config/dynamodb.ts`
- `api/src/domain/order.ts`
- `api/src/application/models/order-inputs.ts`
- `api/src/application/models/table-description.ts`
- `api/src/application/models/table-readiness.ts`
- `api/src/adapters/outbound/dynamodb/orders-table-verifier.ts`
- `api/src/adapters/outbound/dynamodb/dynamo-order-repository.ts`
- `api/src/adapters/inbound/http/orders-http-handlers.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/application/ports/orders-use-case.ts`
- `api/src/application/ports/order-repository.ts`
- `api/src/application/ports/http-router.ts`
- `api/src/application/errors/application-errors.ts`
- `api/src/adapters/outbound/dynamodb/order-item.ts`
- `api/src/adapters/inbound/http/order-http.dto.ts`
- `api/src/application/ports/id-generator.ts`
- `api/src/adapters/outbound/id/uuid-id-generator.ts`
- `api/src/application/orders.service.ts`
- `api/src/app.module.ts`
- `api/src/app.ts`
- `api/src/main.ts`
- `client/src/main.tsx`
- `client/package.json`
- `client/tsconfig.json`
- `client/vite.config.ts`
- `client/index.html`
- `client/src/vite-env.d.ts`
- `client/src/domain/order.ts`
- `client/src/domain/order-form-values.ts`
- `client/src/application/models/order-inputs.ts`
- `client/src/application/ports/orders-gateway.ts`
- `client/src/application/errors/orders-gateway-error.ts`
- `client/src/infrastructure/http/http-client.ts`
- `client/src/adapters/outbound/http/orders-api-client.ts`
- `client/src/adapters/inbound/pages/orders-page.tsx`
- `client/src/adapters/outbound/http/order-dto.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/modules/orders-table/main.tf`
- `infra/modules/orders-table/variables.tf`
- `infra/modules/orders-table/outputs.tf`
- `infra/environments/dev/terraform.tfvars`
- `infra/variables.tf`
- `infra/terraform.tfvars`
- `infra/README.md`
- `infra/modules/orders-table/iam.tf`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src/` (presente)
- `api/src/adapters/inbound/http/` (presente)
- `api/src/adapters/outbound/dynamodb/` (presente)
- `api/src/adapters/outbound/id/` (presente)
- `api/src/application/errors/` (presente)
- `api/src/application/models/` (presente)
- `api/src/application/ports/` (presente)
- `api/src/config/` (presente)
- `api/src/domain/` (presente)
- `client` (presente)
- `client/src/` (presente)
- `client/src/adapters/inbound/pages/` (presente)
- `client/src/adapters/outbound/http/` (presente)
- `client/src/application/errors/` (presente)
- `client/src/application/models/` (presente)
- `client/src/application/ports/` (presente)
- `client/src/config/` (ausente)
- `client/src/domain/` (presente)
- `client/src/infrastructure/http/` (presente)
- `infra` (presente)
- `infra/` (presente)
- `infra/modules/` (presente)
- `infra/modules/orders-table/` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal con puertos y adaptadores: casos de uso en el núcleo, API HTTP como adaptador de entrada y DynamoDB como adaptador de salida**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e c2-1)
- Mision: Gestionar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
