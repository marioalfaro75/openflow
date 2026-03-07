import { createDb } from './client.js';
import { tenants, users, teams, teamMembers, roles, permissions, userRoles, workItems, workItemSequence, incidents, configurationItems, ciRelationships, knowledgeArticles, slaDefinitions } from './schema/index.js';
import { sql } from 'drizzle-orm';

// We'll use a pre-generated argon2id hash for "admin123" for seeding
// This avoids needing argon2 as a dependency in the db package
const ADMIN_PASSWORD_HASH = '$argon2id$v=19$m=65536,t=3,p=4$s2YphW7pDfmRxgP+lbZh9w$QmzevDe0DE++/eeKYulnAjJ9vwz03JX3vdEVtj955XE';

export async function seed() {
  const db = createDb();

  console.log('Seeding database...');

  // 1. Create tenant
  const [tenant] = await db.insert(tenants).values({
    name: 'Acme Corp',
    slug: 'acme-corp',
    settings: { timezone: 'America/New_York', locale: 'en-US' },
  }).returning();
  console.log(`Created tenant: ${tenant.name} (${tenant.id})`);

  // 2. Create admin user
  const [adminUser] = await db.insert(users).values({
    tenantId: tenant.id,
    email: 'admin@openflow.dev',
    passwordHash: ADMIN_PASSWORD_HASH,
    firstName: 'Admin',
    lastName: 'User',
    displayName: 'Admin User',
  }).returning();
  console.log(`Created admin user: ${adminUser.email} (${adminUser.id})`);

  // 3. Create additional users
  const [agent1] = await db.insert(users).values({
    tenantId: tenant.id,
    email: 'agent@openflow.dev',
    passwordHash: ADMIN_PASSWORD_HASH,
    firstName: 'Jane',
    lastName: 'Agent',
    displayName: 'Jane Agent',
  }).returning();

  const [agent2] = await db.insert(users).values({
    tenantId: tenant.id,
    email: 'tech@openflow.dev',
    passwordHash: ADMIN_PASSWORD_HASH,
    firstName: 'Bob',
    lastName: 'Tech',
    displayName: 'Bob Tech',
  }).returning();

  // 4. Create roles
  const [adminRole] = await db.insert(roles).values({
    tenantId: tenant.id,
    name: 'admin',
    description: 'Full system administrator',
    isSystem: true,
  }).returning();

  const [agentRole] = await db.insert(roles).values({
    tenantId: tenant.id,
    name: 'agent',
    description: 'Service desk agent',
    isSystem: true,
  }).returning();

  await db.insert(roles).values({
    tenantId: tenant.id,
    name: 'employee',
    description: 'End user / employee',
    isSystem: true,
  });

  // 5. Assign permissions
  await db.insert(permissions).values([
    { roleId: adminRole.id, resource: '*', action: 'manage' },
    { roleId: agentRole.id, resource: 'work_items', action: 'create' },
    { roleId: agentRole.id, resource: 'work_items', action: 'read' },
    { roleId: agentRole.id, resource: 'work_items', action: 'update' },
    { roleId: agentRole.id, resource: 'knowledge_articles', action: 'read' },
    { roleId: agentRole.id, resource: 'configuration_items', action: 'read' },
  ]);

  // 6. Assign roles to users
  await db.insert(userRoles).values([
    { userId: adminUser.id, roleId: adminRole.id },
    { userId: agent1.id, roleId: agentRole.id },
    { userId: agent2.id, roleId: agentRole.id },
  ]);

  // 7. Create team
  const [itTeam] = await db.insert(teams).values({
    tenantId: tenant.id,
    name: 'IT Service Desk',
    description: 'Front-line IT support team',
    managerId: adminUser.id,
  }).returning();

  await db.insert(teamMembers).values([
    { teamId: itTeam.id, userId: adminUser.id },
    { teamId: itTeam.id, userId: agent1.id },
    { teamId: itTeam.id, userId: agent2.id },
  ]);
  console.log(`Created team: ${itTeam.name}`);

  // 8. Create work item sequences
  await db.insert(workItemSequence).values([
    { tenantId: tenant.id, type: 'incident', lastNumber: 5 },
    { tenantId: tenant.id, type: 'service_request', lastNumber: 0 },
    { tenantId: tenant.id, type: 'knowledge', lastNumber: 2 },
  ]);

  // 9. Create sample incidents
  const incidentData = [
    { title: 'Email server unreachable', description: 'Exchange server is down, no one can send or receive emails.', state: 'in_progress', priority: 'critical', assigneeId: agent1.id, urgency: 'critical', impact: 'critical', major: true },
    { title: 'VPN disconnecting frequently', description: 'Multiple users reporting VPN drops every 10-15 minutes.', state: 'new', priority: 'high', assigneeId: null, urgency: 'high', impact: 'medium', major: false },
    { title: 'Printer on 3rd floor not working', description: 'HP LaserJet on 3rd floor showing paper jam error but no jam visible.', state: 'in_progress', priority: 'medium', assigneeId: agent2.id, urgency: 'medium', impact: 'low', major: false },
    { title: 'Cannot install software update', description: 'Windows update KB5034441 failing with error 0x80070643.', state: 'resolved', priority: 'low', assigneeId: agent1.id, urgency: 'low', impact: 'low', major: false },
    { title: 'Database backup failure alert', description: 'Automated backup job for production DB failed at 02:00 AM.', state: 'new', priority: 'high', assigneeId: null, urgency: 'high', impact: 'high', major: false },
  ];

  for (let i = 0; i < incidentData.length; i++) {
    const inc = incidentData[i];
    const [wi] = await db.insert(workItems).values({
      tenantId: tenant.id,
      number: `INC${String(i + 1).padStart(7, '0')}`,
      type: 'incident',
      title: inc.title,
      description: inc.description,
      state: inc.state,
      priority: inc.priority,
      assigneeId: inc.assigneeId,
      assignmentGroupId: itTeam.id,
      reporterId: adminUser.id,
    }).returning();

    await db.insert(incidents).values({
      workItemId: wi.id,
      urgency: inc.urgency,
      impact: inc.impact,
      calculatedPriority: inc.priority,
      majorIncident: inc.major,
    });
  }
  console.log('Created 5 sample incidents');

  // 10. Create configuration items
  const [ciServer] = await db.insert(configurationItems).values({
    tenantId: tenant.id,
    name: 'PROD-WEB-01',
    className: 'Server',
    category: 'hardware',
    status: 'active',
    ownerId: adminUser.id,
    attributes: { os: 'Ubuntu 22.04', cpu: '8 vCPU', ram: '32GB', location: 'US-East-1' },
  }).returning();

  const [ciDb] = await db.insert(configurationItems).values({
    tenantId: tenant.id,
    name: 'PROD-DB-01',
    className: 'Database',
    category: 'software',
    status: 'active',
    ownerId: adminUser.id,
    attributes: { engine: 'PostgreSQL 16', storage: '500GB', replicas: 2 },
  }).returning();

  const [ciApp] = await db.insert(configurationItems).values({
    tenantId: tenant.id,
    name: 'ERP-Application',
    className: 'Application',
    category: 'software',
    status: 'active',
    attributes: { version: '4.2.1', vendor: 'Internal', users: 500 },
  }).returning();

  await db.insert(ciRelationships).values([
    { tenantId: tenant.id, sourceId: ciApp.id, targetId: ciServer.id, type: 'runs_on' },
    { tenantId: tenant.id, sourceId: ciApp.id, targetId: ciDb.id, type: 'depends_on' },
  ]);
  console.log('Created 3 CIs with relationships');

  // 11. Create knowledge articles
  await db.insert(knowledgeArticles).values([
    {
      tenantId: tenant.id,
      number: 'KB0000001',
      title: 'How to connect to the VPN',
      body: '# VPN Connection Guide\n\n1. Download the VPN client from the IT portal\n2. Install and open the application\n3. Enter the server address: vpn.acme.com\n4. Use your corporate credentials to log in\n5. Select "Full Tunnel" mode for complete access\n\n## Troubleshooting\n- If connection drops, try switching to TCP protocol\n- Clear DNS cache: `ipconfig /flushdns`',
      categoryId: 'network',
      authorId: adminUser.id,
      status: 'published',
      viewCount: 142,
      helpfulCount: 38,
      tags: ['vpn', 'network', 'remote-work'],
      publishedAt: new Date(),
    },
    {
      tenantId: tenant.id,
      number: 'KB0000002',
      title: 'Password reset procedure',
      body: '# Password Reset\n\n## Self-Service Reset\n1. Go to https://password.acme.com\n2. Click "Forgot Password"\n3. Enter your email address\n4. Follow the link in the email\n\n## Requirements\n- Minimum 12 characters\n- At least one uppercase, lowercase, number, and special character\n- Cannot reuse last 10 passwords',
      categoryId: 'security',
      authorId: adminUser.id,
      status: 'published',
      viewCount: 89,
      helpfulCount: 22,
      tags: ['password', 'security', 'self-service'],
      publishedAt: new Date(),
    },
  ]);
  console.log('Created 2 knowledge articles');

  // 12. Create SLA definitions
  await db.insert(slaDefinitions).values([
    { tenantId: tenant.id, name: 'Critical SLA', priority: 'critical', responseTimeMinutes: 15, resolutionTimeMinutes: 240 },
    { tenantId: tenant.id, name: 'High SLA', priority: 'high', responseTimeMinutes: 60, resolutionTimeMinutes: 480 },
    { tenantId: tenant.id, name: 'Medium SLA', priority: 'medium', responseTimeMinutes: 240, resolutionTimeMinutes: 1440 },
    { tenantId: tenant.id, name: 'Low SLA', priority: 'low', responseTimeMinutes: 480, resolutionTimeMinutes: 2880 },
  ]);
  console.log('Created 4 SLA definitions');

  console.log('Seed complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
