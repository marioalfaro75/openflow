import { StringCodec, AckPolicy } from 'nats';
import {
  getJetStream,
  getJetStreamManager,
  SUBJECTS,
  type WorkItemEvent,
  type NotificationEvent,
} from '@openflow/messaging';
import { NotificationService, EmailService } from '@openflow/notification-service';
import { createLogger } from '@openflow/telemetry';
import type { Database } from '@openflow/db';

const logger = createLogger('notification-handler');
const sc = StringCodec();

export async function setupNotificationHandler(db: Database) {
  const js = await getJetStream();
  const jsm = await getJetStreamManager();
  const notificationService = new NotificationService(db);
  const emailService = new EmailService();

  // Consumer for notification.send events
  try {
    await jsm.consumers.add('NOTIFICATIONS', {
      durable_name: 'notification-sender',
      filter_subject: SUBJECTS.NOTIFICATION_SEND,
      ack_policy: AckPolicy.Explicit,
    });
  } catch {
    // Consumer may already exist
  }

  const consumer = await js.consumers.get('NOTIFICATIONS', 'notification-sender');
  const sub = await consumer.consume();

  (async () => {
    for await (const msg of sub) {
      try {
        const event = JSON.parse(sc.decode(msg.data)) as NotificationEvent;
        logger.info({ event }, 'Processing notification');

        // Create in-app notification
        if (event.channel === 'in_app' || event.channel === 'both') {
          await notificationService.create({
            tenantId: event.tenantId,
            userId: event.userId,
            title: event.title,
            body: event.body,
            channel: 'in_app',
            actionUrl: event.actionUrl,
          });
        }

        // Send email if needed
        if (event.channel === 'email' || event.channel === 'both') {
          try {
            await emailService.send(event.userId, event.title, `<p>${event.body}</p>`);
          } catch (err) {
            logger.error(err, 'Failed to send email');
          }
        }

        msg.ack();
      } catch (err) {
        logger.error(err, 'Failed to process notification');
        msg.nak();
      }
    }
  })();

  // Consumer for work_item events
  try {
    await jsm.consumers.add('WORK_ITEMS', {
      durable_name: 'work-item-notifier',
      filter_subject: 'work_item.>',
      ack_policy: AckPolicy.Explicit,
    });
  } catch {
    // Consumer may already exist
  }

  const wiConsumer = await js.consumers.get('WORK_ITEMS', 'work-item-notifier');
  const wiSub = await wiConsumer.consume();

  (async () => {
    for await (const msg of wiSub) {
      try {
        const event = JSON.parse(sc.decode(msg.data)) as WorkItemEvent;

        // Auto-generate notifications for work item events
        if (event.changes?.assigneeId) {
          const newAssignee = event.changes.assigneeId.new as string;
          if (newAssignee) {
            await notificationService.create({
              tenantId: event.tenantId,
              userId: newAssignee,
              title: 'Incident assigned to you',
              body: `You have been assigned to an incident.`,
              channel: 'in_app',
              actionUrl: `/incidents`,
            });
          }
        }

        msg.ack();
      } catch (err) {
        logger.error(err, 'Failed to process work item event');
        msg.nak();
      }
    }
  })();

  logger.info('Notification handler started');
}
