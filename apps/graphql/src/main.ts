import { buildApp } from './app.js';
import { createLogger } from '@openflow/telemetry';

const logger = createLogger('graphql');
const port = parseInt(process.env.GRAPHQL_PORT || '3001', 10);
const host = process.env.GRAPHQL_HOST || '0.0.0.0';

async function start() {
  const app = await buildApp();
  try {
    await app.listen({ port, host });
    logger.info(`OpenFlow GraphQL listening on ${host}:${port}`);
    logger.info(`GraphiQL: http://localhost:${port}/graphiql`);
  } catch (err) {
    logger.error(err, 'Failed to start GraphQL server');
    process.exit(1);
  }
}

start();
