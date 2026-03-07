export interface ClassificationResult {
  category: string;
  subcategory: string;
  confidence: number;
  suggestedPriority: string;
}

/** Stub - returns mock classification based on simple keyword matching. */
export async function classifyIncident(title: string, description: string): Promise<ClassificationResult> {
  const text = `${title} ${description}`.toLowerCase();

  if (text.includes('network') || text.includes('connectivity') || text.includes('vpn') || text.includes('wifi')) {
    return { category: 'Network', subcategory: 'Connectivity', confidence: 0.85, suggestedPriority: 'P3' };
  }
  if (text.includes('password') || text.includes('access') || text.includes('login') || text.includes('permission')) {
    return { category: 'Access', subcategory: 'Authentication', confidence: 0.82, suggestedPriority: 'P3' };
  }
  if (text.includes('server') || text.includes('hardware') || text.includes('disk') || text.includes('memory')) {
    return { category: 'Hardware', subcategory: 'Server', confidence: 0.78, suggestedPriority: 'P2' };
  }
  if (text.includes('crash') || text.includes('error') || text.includes('bug') || text.includes('not working')) {
    return { category: 'Software', subcategory: 'Application', confidence: 0.80, suggestedPriority: 'P3' };
  }

  return { category: 'General', subcategory: 'Other', confidence: 0.50, suggestedPriority: 'P4' };
}
