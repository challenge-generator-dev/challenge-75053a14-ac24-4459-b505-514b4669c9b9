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