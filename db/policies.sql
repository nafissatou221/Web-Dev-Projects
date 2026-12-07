-- Row Level Security: tenant isolation is enforced in Postgres even if an
-- application query forgets its user filter. Every app request runs inside
-- withUser(), which sets app.user_id with SET LOCAL inside a transaction.

CREATE OR REPLACE FUNCTION public.current_user_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$ SELECT NULLIF(current_setting('app.user_id', true), '')::uuid $$;

-- SECURITY DEFINER so the admin check cannot recurse into user_profiles RLS.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles p
    WHERE p.user_id = public.current_user_id() AND p.role = 'admin'
  )
$$;

-- Profiles are created by the sign-up server action via withUser(), because
-- the app role cannot install a trigger on the managed neon_auth.user table.
-- RLS is enabled (not FORCED) here so is_admin() can read profiles without
-- recursing into its own policy.

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_self ON public.user_profiles
  FOR ALL USING (user_id = public.current_user_id() OR public.is_admin())
  WITH CHECK (user_id = public.current_user_id() OR public.is_admin());

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks FORCE ROW LEVEL SECURITY;
CREATE POLICY tasks_self ON public.tasks
  FOR ALL USING (user_id = public.current_user_id() OR public.is_admin())
  WITH CHECK (user_id = public.current_user_id() OR public.is_admin());

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions FORCE ROW LEVEL SECURITY;
CREATE POLICY transactions_self ON public.transactions
  FOR ALL USING (user_id = public.current_user_id() OR public.is_admin())
  WITH CHECK (user_id = public.current_user_id() OR public.is_admin());

ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entitlements FORCE ROW LEVEL SECURITY;
CREATE POLICY entitlements_read ON public.entitlements
  FOR SELECT USING (user_id = public.current_user_id() OR public.is_admin());
CREATE POLICY entitlements_admin_write ON public.entitlements
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY logs_read ON public.access_logs
  FOR SELECT USING (user_id = public.current_user_id() OR public.is_admin());
CREATE POLICY logs_insert ON public.access_logs
  FOR INSERT WITH CHECK (user_id = public.current_user_id());

ALTER TABLE public.premium_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.premium_content FORCE ROW LEVEL SECURITY;
CREATE POLICY content_read ON public.premium_content
  FOR SELECT USING (published OR public.is_admin());
CREATE POLICY content_admin_write ON public.premium_content
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
