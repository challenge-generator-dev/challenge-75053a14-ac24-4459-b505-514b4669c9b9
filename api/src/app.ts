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