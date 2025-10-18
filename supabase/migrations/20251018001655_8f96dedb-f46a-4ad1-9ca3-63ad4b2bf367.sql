-- Simply revoke public access to the materialized view
-- It will only be accessible via service_role for admin dashboards
REVOKE ALL ON public.analysis_health_metrics FROM PUBLIC;
REVOKE ALL ON public.analysis_health_metrics FROM anon;
REVOKE ALL ON public.analysis_health_metrics FROM authenticated;

-- Only service_role (admin backend) can access it
GRANT SELECT ON public.analysis_health_metrics TO service_role;