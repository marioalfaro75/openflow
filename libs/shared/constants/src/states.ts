export const WORK_ITEM_STATES = ['new', 'in_progress', 'on_hold', 'resolved', 'closed', 'cancelled'] as const;
export type WorkItemState = (typeof WORK_ITEM_STATES)[number];

export const INCIDENT_TRANSITIONS: Record<WorkItemState, WorkItemState[]> = {
  new: ['in_progress', 'cancelled'],
  in_progress: ['on_hold', 'resolved', 'cancelled'],
  on_hold: ['in_progress'],
  resolved: ['closed', 'in_progress'],  // reopen goes back to in_progress
  closed: ['in_progress'],  // reopen
  cancelled: [],
};

export function canTransition(from: WorkItemState, to: WorkItemState): boolean {
  return INCIDENT_TRANSITIONS[from]?.includes(to) ?? false;
}
