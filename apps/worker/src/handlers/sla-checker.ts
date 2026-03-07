import { lt, eq, and, isNull } from 'drizzle-orm';
import { slaRecords, workItems } from '@openflow/db';
import { NotificationService } from '@openflow/notification-service';
import { createLogger } from '@openflow/telemetry';
import type { Database } from '@openflow/db';

const logger = createLogger('sla-checker');
const CHECK_INTERVAL = 60_000; // 1 minute

export async function setupSLAChecker(db: Database) {
  const notificationService = new NotificationService(db);

  async function checkSLAs() {
    const now = new Date();
    const warningWindow = new Date(now.getTime() + 30 * 60_000); // 30 minutes ahead

    try {
      // Find SLA records approaching response deadline
      const approachingResponse = await db
        .select({
          id: slaRecords.id,
          workItemId: slaRecords.workItemId,
          responseDeadline: slaRecords.responseDeadline,
          tenantId: workItems.tenantId,
          assigneeId: workItems.assigneeId,
          number: workItems.number,
        })
        .from(slaRecords)
        .innerJoin(workItems, eq(slaRecords.workItemId, workItems.id))
        .where(
          and(
            isNull(slaRecords.respondedAt),
            eq(slaRecords.responseBreach, false),
            lt(slaRecords.responseDeadline, warningWindow),
          ),
        );

      for (const record of approachingResponse) {
        if (now > record.responseDeadline) {
          // Breach!
          await db
            .update(slaRecords)
            .set({ responseBreach: true })
            .where(eq(slaRecords.id, record.id));
          logger.warn({ workItemId: record.workItemId }, 'SLA response breach');
        }

        if (record.assigneeId) {
          await notificationService.create({
            tenantId: record.tenantId,
            userId: record.assigneeId,
            title: `SLA Warning: ${record.number}`,
            body: `Response SLA for ${record.number} is ${now > record.responseDeadline ? 'breached' : 'approaching deadline'}.`,
            channel: 'in_app',
            actionUrl: '/incidents',
          });
        }
      }

      // Find SLA records approaching resolution deadline
      const approachingResolution = await db
        .select({
          id: slaRecords.id,
          workItemId: slaRecords.workItemId,
          resolutionDeadline: slaRecords.resolutionDeadline,
          tenantId: workItems.tenantId,
          assigneeId: workItems.assigneeId,
          number: workItems.number,
        })
        .from(slaRecords)
        .innerJoin(workItems, eq(slaRecords.workItemId, workItems.id))
        .where(
          and(
            isNull(slaRecords.resolvedAt),
            eq(slaRecords.resolutionBreach, false),
            lt(slaRecords.resolutionDeadline, warningWindow),
          ),
        );

      for (const record of approachingResolution) {
        if (now > record.resolutionDeadline) {
          await db
            .update(slaRecords)
            .set({ resolutionBreach: true })
            .where(eq(slaRecords.id, record.id));
          logger.warn(
            { workItemId: record.workItemId },
            'SLA resolution breach',
          );
        }

        if (record.assigneeId) {
          await notificationService.create({
            tenantId: record.tenantId,
            userId: record.assigneeId,
            title: `SLA Warning: ${record.number}`,
            body: `Resolution SLA for ${record.number} is ${now > record.resolutionDeadline ? 'breached' : 'approaching deadline'}.`,
            channel: 'in_app',
            actionUrl: '/incidents',
          });
        }
      }
    } catch (err) {
      logger.error(err, 'SLA check failed');
    }
  }

  // Run immediately, then on interval
  await checkSLAs();
  setInterval(checkSLAs, CHECK_INTERVAL);
  logger.info('SLA checker started (interval: 60s)');
}
