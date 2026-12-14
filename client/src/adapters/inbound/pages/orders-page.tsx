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