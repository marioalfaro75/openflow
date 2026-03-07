export interface Notification {
  id: string;
  tenantId: string;
  userId: string;
  title: string;
  body: string;
  channel: 'in_app' | 'email';
  isRead: boolean;
  actionUrl?: string;
  createdAt: Date;
  readAt?: Date;
}
