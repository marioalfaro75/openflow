import {
  users,
  teams,
  teamMembers,
  workItems,
  incidents,
  configurationItems,
} from '@openflow/db';
import { eq, and, desc } from 'drizzle-orm';
import type { GQLContext } from '../context.js';

export const resolvers = {
  Query: {
    async users(_: unknown, args: { limit?: number; offset?: number }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');
      return ctx.db
        .select()
        .from(users)
        .where(eq(users.tenantId, ctx.user.tenantId))
        .limit(args.limit ?? 20)
        .offset(args.offset ?? 0);
    },

    async user(_: unknown, args: { id: string }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');
      const rows = await ctx.db
        .select()
        .from(users)
        .where(and(eq(users.id, args.id), eq(users.tenantId, ctx.user.tenantId)));
      return rows[0] ?? null;
    },

    async teams(_: unknown, args: { limit?: number; offset?: number }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');
      return ctx.db
        .select()
        .from(teams)
        .where(eq(teams.tenantId, ctx.user.tenantId))
        .limit(args.limit ?? 20)
        .offset(args.offset ?? 0);
    },

    async team(_: unknown, args: { id: string }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');
      const rows = await ctx.db
        .select()
        .from(teams)
        .where(and(eq(teams.id, args.id), eq(teams.tenantId, ctx.user.tenantId)));
      return rows[0] ?? null;
    },

    async incidents(
      _: unknown,
      args: { limit?: number; offset?: number; state?: string; priority?: string },
      ctx: GQLContext,
    ) {
      if (!ctx.user) throw new Error('Unauthorized');

      const conditions = [eq(workItems.tenantId, ctx.user.tenantId)];
      if (args.state) conditions.push(eq(workItems.state, args.state));
      if (args.priority) conditions.push(eq(workItems.priority, args.priority));

      const rows = await ctx.db
        .select({
          id: incidents.id,
          workItemId: incidents.workItemId,
          urgency: incidents.urgency,
          impact: incidents.impact,
          calculatedPriority: incidents.calculatedPriority,
          majorIncident: incidents.majorIncident,
          configurationItemId: incidents.configurationItemId,
          slaDefinitionId: incidents.slaDefinitionId,
          resolutionNotes: incidents.resolutionNotes,
        })
        .from(incidents)
        .innerJoin(workItems, eq(incidents.workItemId, workItems.id))
        .where(and(...conditions))
        .orderBy(desc(workItems.createdAt))
        .limit(args.limit ?? 20)
        .offset(args.offset ?? 0);

      return rows;
    },

    async incident(_: unknown, args: { id: string }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');
      const rows = await ctx.db
        .select({
          id: incidents.id,
          workItemId: incidents.workItemId,
          urgency: incidents.urgency,
          impact: incidents.impact,
          calculatedPriority: incidents.calculatedPriority,
          majorIncident: incidents.majorIncident,
          configurationItemId: incidents.configurationItemId,
          slaDefinitionId: incidents.slaDefinitionId,
          resolutionNotes: incidents.resolutionNotes,
        })
        .from(incidents)
        .innerJoin(workItems, eq(incidents.workItemId, workItems.id))
        .where(and(eq(incidents.id, args.id), eq(workItems.tenantId, ctx.user.tenantId)));
      return rows[0] ?? null;
    },

    async configurationItems(
      _: unknown,
      args: { limit?: number; offset?: number; ciClass?: string; status?: string },
      ctx: GQLContext,
    ) {
      if (!ctx.user) throw new Error('Unauthorized');

      const conditions = [eq(configurationItems.tenantId, ctx.user.tenantId)];
      if (args.ciClass) conditions.push(eq(configurationItems.className, args.ciClass));
      if (args.status) conditions.push(eq(configurationItems.status, args.status));

      return ctx.db
        .select()
        .from(configurationItems)
        .where(and(...conditions))
        .limit(args.limit ?? 20)
        .offset(args.offset ?? 0);
    },

    async configurationItem(_: unknown, args: { id: string }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');
      const rows = await ctx.db
        .select()
        .from(configurationItems)
        .where(
          and(eq(configurationItems.id, args.id), eq(configurationItems.tenantId, ctx.user.tenantId)),
        );
      return rows[0] ?? null;
    },
  },

  Mutation: {
    async updateIncidentState(_: unknown, args: { id: string; state: string }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');

      // Find the incident and verify tenant
      const incidentRows = await ctx.db
        .select()
        .from(incidents)
        .innerJoin(workItems, eq(incidents.workItemId, workItems.id))
        .where(and(eq(incidents.id, args.id), eq(workItems.tenantId, ctx.user.tenantId)));

      if (incidentRows.length === 0) throw new Error('Incident not found');

      const workItemId = incidentRows[0].incidents.workItemId;

      // Update the work item state
      await ctx.db
        .update(workItems)
        .set({ state: args.state, updatedAt: new Date() })
        .where(eq(workItems.id, workItemId));

      // Return the updated incident
      const updated = await ctx.db
        .select()
        .from(incidents)
        .where(eq(incidents.id, args.id));

      return updated[0] ?? null;
    },

    async assignIncident(_: unknown, args: { id: string; assigneeId: string }, ctx: GQLContext) {
      if (!ctx.user) throw new Error('Unauthorized');

      // Find the incident and verify tenant
      const incidentRows = await ctx.db
        .select()
        .from(incidents)
        .innerJoin(workItems, eq(incidents.workItemId, workItems.id))
        .where(and(eq(incidents.id, args.id), eq(workItems.tenantId, ctx.user.tenantId)));

      if (incidentRows.length === 0) throw new Error('Incident not found');

      const workItemId = incidentRows[0].incidents.workItemId;

      // Update the work item assignee
      await ctx.db
        .update(workItems)
        .set({ assigneeId: args.assigneeId, updatedAt: new Date() })
        .where(eq(workItems.id, workItemId));

      // Return the updated incident
      const updated = await ctx.db
        .select()
        .from(incidents)
        .where(eq(incidents.id, args.id));

      return updated[0] ?? null;
    },
  },

  Incident: {
    async workItem(parent: { workItemId: string }, _args: unknown, ctx: GQLContext) {
      if (!parent.workItemId) return null;
      const rows = await ctx.db
        .select()
        .from(workItems)
        .where(eq(workItems.id, parent.workItemId));
      return rows[0] ?? null;
    },
  },

  Team: {
    async members(parent: { id: string }, _args: unknown, ctx: GQLContext) {
      const rows = await ctx.db
        .select({
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          displayName: users.displayName,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(teamMembers)
        .innerJoin(users, eq(teamMembers.userId, users.id))
        .where(eq(teamMembers.teamId, parent.id));
      return rows;
    },

    leadId(parent: { managerId: string }) {
      return parent.managerId ?? null;
    },
  },

  User: {
    active(parent: { isActive: boolean }) {
      return parent.isActive;
    },
  },

  ConfigurationItem: {
    ciClass(parent: { className: string }) {
      return parent.className;
    },

    environment(_parent: unknown) {
      // The DB schema does not have an environment column; return null
      return null;
    },

    description(parent: { category?: string }) {
      // The DB schema uses 'category' rather than 'description' for CIs
      // Map category to description for GraphQL compatibility
      return parent.category ?? null;
    },

    attributes(parent: { attributes: Record<string, unknown> | null }) {
      return parent.attributes ? JSON.stringify(parent.attributes) : null;
    },
  },
};
