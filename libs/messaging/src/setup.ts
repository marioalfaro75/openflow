import { RetentionPolicy } from 'nats';
import { getJetStreamManager } from './client.js';
import { STREAMS } from './events.js';

export async function setupStreams(): Promise<void> {
  const jsm = await getJetStreamManager();

  const streamConfigs = [
    { name: STREAMS.WORK_ITEMS, subjects: ['work_item.>', 'incident.>'] },
    { name: STREAMS.NOTIFICATIONS, subjects: ['notification.>'] },
    { name: STREAMS.WORKFLOWS, subjects: ['workflow.>', 'sla.>'] },
  ];

  for (const config of streamConfigs) {
    try {
      await jsm.streams.info(config.name);
      await jsm.streams.update(config.name, {
        subjects: config.subjects,
        max_msgs: 100000,
        max_age: 7 * 24 * 60 * 60 * 1_000_000_000, // 7 days in nanoseconds
      });
    } catch {
      await jsm.streams.add({
        name: config.name,
        subjects: config.subjects,
        retention: RetentionPolicy.Limits,
        max_msgs: 100000,
        max_age: 7 * 24 * 60 * 60 * 1_000_000_000,
      });
    }
  }
}
