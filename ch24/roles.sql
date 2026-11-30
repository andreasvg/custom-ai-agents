-- The role that all model-driven code connects as. Privileges are
-- what make it read-only; the settings only bound what a query costs.
CREATE ROLE analyst_ro LOGIN PASSWORD 'analyst' NOSUPERUSER NOCREATEDB
  NOCREATEROLE CONNECTION LIMIT 5;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON SCHEMA raw FROM PUBLIC;
GRANT USAGE ON SCHEMA analytics TO analyst_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA analytics TO analyst_ro;
ALTER ROLE analyst_ro SET search_path = analytics;
ALTER ROLE analyst_ro SET default_transaction_read_only = on;
ALTER ROLE analyst_ro SET statement_timeout = '3s';
ALTER ROLE analyst_ro SET idle_in_transaction_session_timeout = '10s';
ALTER ROLE analyst_ro SET lock_timeout = '1s';
