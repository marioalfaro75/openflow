export const WORK_ITEM_TYPES = ['incident', 'service_request', 'change', 'problem', 'task'] as const;
export type WorkItemType = (typeof WORK_ITEM_TYPES)[number];
