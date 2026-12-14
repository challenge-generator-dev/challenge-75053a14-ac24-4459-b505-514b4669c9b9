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