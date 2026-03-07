import { metrics, type Counter, type Histogram } from '@opentelemetry/api';

export function createCounter(name: string, description: string): Counter {
  return metrics.getMeter('openflow').createCounter(name, { description });
}

export function createHistogram(name: string, description: string, unit?: string): Histogram {
  return metrics.getMeter('openflow').createHistogram(name, { description, unit });
}
