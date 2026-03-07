import { createRouter, createRoute, createRootRouteWithContext, redirect } from '@tanstack/react-router';
import { RootLayout } from './layouts/root-layout.js';
import { ShellLayout } from './layouts/shell-layout.js';
import { LoginPage } from './pages/login.js';
import { DashboardPage } from './pages/dashboard.js';
import { IncidentsPage } from './pages/incidents.js';
import { IncidentCreatePage } from './pages/incident-create.js';
import { CMDBPage } from './pages/cmdb.js';
import { KnowledgePage } from './pages/knowledge.js';
import { WorkflowsPage } from './pages/workflows.js';
import { ReportsPage } from './pages/reports.js';
import { UserManagementPage } from './pages/admin/user-management.js';
import { TeamManagementPage } from './pages/admin/team-management.js';
import { RoleManagementPage } from './pages/admin/role-management.js';
import { SLAManagementPage } from './pages/admin/sla-management.js';
import { useAuthStore } from './stores/auth.js';

const rootRoute = createRootRouteWithContext()({
  component: RootLayout,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
  beforeLoad: () => {
    if (useAuthStore.getState().isAuthenticated) {
      throw redirect({ to: '/' });
    }
  },
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  component: ShellLayout,
  beforeLoad: () => {
    if (!useAuthStore.getState().isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/',
  component: DashboardPage,
});

const incidentsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/incidents',
  component: IncidentsPage,
});

const incidentCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/incidents/new',
  component: IncidentCreatePage,
});

const cmdbRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/cmdb',
  component: CMDBPage,
});

const knowledgeRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/knowledge',
  component: KnowledgePage,
});

const workflowsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/workflows',
  component: WorkflowsPage,
});

const reportsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/reports',
  component: ReportsPage,
});

const adminUsersRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/admin/users',
  component: UserManagementPage,
});

const adminTeamsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/admin/teams',
  component: TeamManagementPage,
});

const adminRolesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/admin/roles',
  component: RoleManagementPage,
});

const adminSLARoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/admin/sla',
  component: SLAManagementPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  authenticatedRoute.addChildren([
    dashboardRoute,
    incidentCreateRoute,
    incidentsRoute,
    cmdbRoute,
    knowledgeRoute,
    workflowsRoute,
    reportsRoute,
    adminUsersRoute,
    adminTeamsRoute,
    adminRolesRoute,
    adminSLARoute,
  ]),
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
