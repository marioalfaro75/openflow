import { createRouter, createRoute, createRootRouteWithContext, redirect } from '@tanstack/react-router';
import { RootLayout } from './layouts/root-layout.js';
import { PortalLayout } from './layouts/portal-layout.js';
import { PortalLoginPage } from './pages/portal-login.js';
import { PortalHomePage } from './pages/portal-home.js';
import { SubmitRequestPage } from './pages/submit-request.js';
import { MyTicketsPage } from './pages/my-tickets.js';
import { TicketDetailPage } from './pages/ticket-detail.js';
import { ArticlesPage } from './pages/articles.js';
import { ArticleViewerPage } from './pages/article-viewer.js';
import { usePortalAuthStore } from './stores/auth.js';

const rootRoute = createRootRouteWithContext()({
  component: RootLayout,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: PortalLoginPage,
  beforeLoad: () => {
    if (usePortalAuthStore.getState().isAuthenticated) {
      throw redirect({ to: '/' });
    }
  },
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  component: PortalLayout,
  beforeLoad: () => {
    if (!usePortalAuthStore.getState().isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const homeRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/',
  component: PortalHomePage,
});

const submitRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/submit',
  component: SubmitRequestPage,
});

const ticketsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/tickets',
  component: MyTicketsPage,
});

const ticketDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/tickets/$ticketId',
  component: TicketDetailPage,
});

const articlesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/articles',
  component: ArticlesPage,
});

const articleViewerRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/articles/$articleId',
  component: ArticleViewerPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  authenticatedRoute.addChildren([
    homeRoute,
    submitRoute,
    ticketsRoute,
    ticketDetailRoute,
    articlesRoute,
    articleViewerRoute,
  ]),
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
