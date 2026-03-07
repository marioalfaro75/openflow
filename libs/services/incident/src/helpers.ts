import { eq, and, sql } from 'drizzle-orm';
import { workItemSequence } from '@openflow/db';
import { canTransition, type WorkItemState } from '@openflow/constants';
import type { Database } from '@openflow/db';

export function validateTransition(from: WorkItemState, to: WorkItemState): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid state transition: ${from} → ${to}`);
  }
}

export async function getNextNumber(db: Database, tenantId: string, type: string, prefix: string): Promise<string> {
  // Atomically increment and return the next sequence number
  const result = await db
    .update(workItemSequence)
    .set({ lastNumber: sql`${workItemSequence.lastNumber} + 1` })
    .where(and(eq(workItemSequence.tenantId, tenantId), eq(workItemSequence.type, type)))
    .returning({ lastNumber: workItemSequence.lastNumber });

  if (result.length === 0) {
    // Create sequence if it doesn't exist
    const inserted = await db
      .insert(workItemSequence)
      .values({ tenantId, type, lastNumber: 1 })
      .returning({ lastNumber: workItemSequence.lastNumber });
    return `${prefix}${String(inserted[0].lastNumber).padStart(7, '0')}`;
  }

  return `${prefix}${String(result[0].lastNumber).padStart(7, '0')}`;
}
