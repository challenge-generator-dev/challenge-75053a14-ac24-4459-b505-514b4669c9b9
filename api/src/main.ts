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