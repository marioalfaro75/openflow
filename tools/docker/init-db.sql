-- =============================================================================
-- OpenFlow Database Initialization
-- =============================================================================
-- This script runs once when the PostgreSQL container is first created.
-- It sets up the extensions, roles, and helper functions needed by OpenFlow.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "timescaledb";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- ---------------------------------------------------------------------------
-- Tenant Role (used for Row-Level Security)
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'openflow_tenant') THEN
    CREATE ROLE openflow_tenant NOLOGIN;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO openflow_tenant;

-- ---------------------------------------------------------------------------
-- Tenant Context Function
-- ---------------------------------------------------------------------------
-- Sets a session-level variable that RLS policies can reference via
-- current_setting('app.tenant_id').
--
-- Usage:  SELECT set_tenant_context('xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx');
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION set_tenant_context(tenant_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM set_config('app.tenant_id', tenant_id::text, false);
END;
$$;

COMMENT ON FUNCTION set_tenant_context(uuid)
  IS 'Sets the app.tenant_id session variable for Row-Level Security policies.';
