import { buildApp } from './app.js';
import { createLogger } from '@openflow/telemetry';

const logger = createLogger('api');
const port = parseInt(process.env.API_PORT || '3000', 10);
const host = process.env.API_HOST || '0.0.0.0';

async function start() {
  const app = await buildApp();

  try {
    await app.listen({ port, host });
    logger.info(`OpenFlow API listening on ${host}:${port}`);
    logger.info(`Swagger UI: http://localhost:${port}/api/v1/docs`);
  } catch (err) {
    logger.error(err, 'Failed to start server');
    process.exit(1);
  }
}

start();
