import { StringCodec, AckPolicy } from 'nats';
import { getJetStream, getJetStreamManager, type WorkItemEvent } from '@openflow/messaging';
import { WorkflowExecutor } from '@openflow/workflow-service';
import { createLogger } from '@openflow/telemetry';
import type { Database } from '@openflow/db';

const logger = createLogger('workflow-handler');
const sc = StringCodec();

export async function setupWorkflowHandler(db: Database) {
  const js = await getJetStream();
  const jsm = await getJetStreamManager();
  const executor = new WorkflowExecutor(db);

  try {
    await jsm.consumers.add('WORK_ITEMS', {
      durable_name: 'workflow-executor',
      filter_subject: 'work_item.>',
      ack_policy: AckPolicy.Explicit,
    });
  } catch {
    // Consumer may already exist
  }

  const consumer = await js.consumers.get('WORK_ITEMS', 'workflow-executor');
  const sub = await consumer.consume();

  (async () => {
    for await (const msg of sub) {
      try {
        const event = JSON.parse(sc.decode(msg.data)) as WorkItemEvent;

        let triggerEvent = 'on_update';
        if (msg.subject.endsWith('.created')) triggerEvent = 'on_create';
        else if (event.changes?.state) triggerEvent = 'on_state_change';

        await executor.evaluate({
          tenantId: event.tenantId,
          entityType: event.type,
          entityId: event.workItemId,
          event: triggerEvent,
          data: { ...event, ...(event.changes || {}) },
        });

        msg.ack();
      } catch (err) {
        logger.error(err, 'Workflow execution failed');
        msg.nak();
      }
    }
  })();

  logger.info('Workflow handler started');
}
