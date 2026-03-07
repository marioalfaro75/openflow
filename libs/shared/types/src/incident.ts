import type { Impact, Priority, Urgency } from '@openflow/constants';

export interface Incident {
  id: string;
  workItemId: string;
  urgency: Urgency;
  impact: Impact;
  calculatedPriority: Priority;
  configurationItemId?: string;
  slaDefinitionId?: string;
  majorIncident: boolean;
  resolutionNotes?: string;
}
