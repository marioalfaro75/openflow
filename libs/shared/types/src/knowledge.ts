export interface KnowledgeArticle {
  id: string;
  tenantId: string;
  number: string;
  title: string;
  body: string;
  categoryId?: string;
  authorId: string;
  status: 'draft' | 'published' | 'archived';
  viewCount: number;
  helpfulCount: number;
  tags: string[];
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
