import { createLogger } from '@openflow/telemetry';
import { connectNats, setupStreams } from '@openflow/messaging';
import { createDb } from '@openflow/db';
import { setupNotificationHandler } from './handlers/notification-handler.js';
import { setupSLAChecker } from './handlers/sla-checker.js';
import { setupWorkflowHandler } from './handlers/workflow-handler.js';

const logger = createLogger('worker');

async function start() {
  logger.info('Starting OpenFlow Worker...');

  const db = createDb();
  await connectNats();
  await setupStreams();

  await setupNotificationHandler(db);
  await setupSLAChecker(db);
  await setupWorkflowHandler(db);

  logger.info('Worker is running. Listening for events...');

  // Keep process alive
  process.on('SIGINT', () => {
    logger.info('Shutting down worker...');
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    logger.info('Shutting down worker...');
    process.exit(0);
  });
}

start().catch((err) => {
  logger.error(err, 'Worker failed to start');
  process.exit(1);
});
