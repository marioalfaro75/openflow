export const CATEGORIES = [
  { id: 'hardware', label: 'Hardware', subcategories: ['laptop', 'desktop', 'printer', 'monitor', 'peripheral'] },
  { id: 'software', label: 'Software', subcategories: ['installation', 'update', 'license', 'bug', 'configuration'] },
  { id: 'network', label: 'Network', subcategories: ['connectivity', 'vpn', 'wifi', 'dns', 'firewall'] },
  { id: 'security', label: 'Security', subcategories: ['access', 'malware', 'phishing', 'data_breach', 'compliance'] },
  { id: 'email', label: 'Email & Collaboration', subcategories: ['outlook', 'teams', 'sharepoint', 'calendar'] },
  { id: 'database', label: 'Database', subcategories: ['performance', 'backup', 'replication', 'access'] },
  { id: 'cloud', label: 'Cloud Services', subcategories: ['aws', 'azure', 'gcp', 'saas'] },
  { id: 'other', label: 'Other', subcategories: ['general'] },
] as const;
