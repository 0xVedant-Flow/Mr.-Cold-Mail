-- ============================================================
-- Mr. Cold Mail — Full Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ──────────────────────────────────────────────────────────────
-- 1. PROFILES
--    One row per auth user. Auto-created on signup via trigger.
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id                   UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                TEXT,
  full_name            TEXT,
  company_name         TEXT,
  role_title           TEXT,
  avatar_url           TEXT,
  offer_text           TEXT,

  -- Plan & billing
  plan                 TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','solo','pro','agency')),
  leads_used           INTEGER NOT NULL DEFAULT 0,
  leads_limit          INTEGER NOT NULL DEFAULT 5,
  subscription_status  TEXT,
  stripe_customer_id   TEXT,
  billing_reset        TIMESTAMPTZ,

  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, plan, leads_used, leads_limit)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'free',
    0,
    5
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Updated_at auto-bump
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();


-- ──────────────────────────────────────────────────────────────
-- 2. CAMPAIGNS
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.campaigns (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  name                TEXT NOT NULL,
  tone                TEXT NOT NULL DEFAULT 'friendly',
  goal                TEXT NOT NULL DEFAULT 'start_conversation',
  custom_instruction  TEXT,
  status              TEXT NOT NULL DEFAULT 'processing'
                        CHECK (status IN ('processing','completed','failed','draft')),
  lead_count          INTEGER NOT NULL DEFAULT 0,
  emails_done         INTEGER NOT NULL DEFAULT 0,

  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS campaigns_updated_at ON public.campaigns;
CREATE TRIGGER campaigns_updated_at
  BEFORE UPDATE ON public.campaigns
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- Index for fast per-user queries
CREATE INDEX IF NOT EXISTS campaigns_user_id_idx ON public.campaigns(user_id);


-- ──────────────────────────────────────────────────────────────
-- 3. LEADS
--    Each row is one prospect inside a campaign.
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.leads (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id       UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,

  first_name        TEXT,
  last_name         TEXT,
  email             TEXT,
  company           TEXT,
  role              TEXT,
  website           TEXT,
  linkedin_url      TEXT,

  -- Set by the generation worker
  scraped_context   TEXT,
  status            TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','processing','done','failed')),

  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS leads_updated_at ON public.leads;
CREATE TRIGGER leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

CREATE INDEX IF NOT EXISTS leads_campaign_id_idx ON public.leads(campaign_id);


-- ──────────────────────────────────────────────────────────────
-- 4. EMAILS
--    One generated (and optionally edited) email per lead.
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.emails (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id     UUID NOT NULL UNIQUE REFERENCES public.leads(id) ON DELETE CASCADE,

  subject     TEXT,
  body        TEXT,
  is_edited   BOOLEAN NOT NULL DEFAULT FALSE,

  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS emails_updated_at ON public.emails;
CREATE TRIGGER emails_updated_at
  BEFORE UPDATE ON public.emails
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

CREATE INDEX IF NOT EXISTS emails_lead_id_idx ON public.emails(lead_id);


-- ──────────────────────────────────────────────────────────────
-- 5. ROW LEVEL SECURITY (RLS)
--    Users can only see / touch their own data.
-- ──────────────────────────────────────────────────────────────

-- profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles: own row" ON public.profiles;
CREATE POLICY "profiles: own row" ON public.profiles
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- campaigns
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "campaigns: own rows" ON public.campaigns;
CREATE POLICY "campaigns: own rows" ON public.campaigns
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- leads (access via campaign ownership)
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "leads: via campaign ownership" ON public.leads;
CREATE POLICY "leads: via campaign ownership" ON public.leads
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      WHERE c.id = leads.campaign_id
        AND c.user_id = auth.uid()
    )
  );

-- emails (access via lead → campaign ownership)
ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "emails: via lead ownership" ON public.emails;
CREATE POLICY "emails: via lead ownership" ON public.emails
  USING (
    EXISTS (
      SELECT 1
      FROM public.leads l
      JOIN public.campaigns c ON c.id = l.campaign_id
      WHERE l.id = emails.lead_id
        AND c.user_id = auth.uid()
    )
  );


-- ──────────────────────────────────────────────────────────────
-- 6. GRANT public schema access to anon / authenticated roles
-- ──────────────────────────────────────────────────────────────
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.profiles  TO authenticated;
GRANT ALL ON public.campaigns TO authenticated;
GRANT ALL ON public.leads     TO authenticated;
GRANT ALL ON public.emails    TO authenticated;

-- Service role needs unrestricted access (used by API routes with SUPABASE_SERVICE_ROLE_KEY)
GRANT ALL ON public.profiles  TO service_role;
GRANT ALL ON public.campaigns TO service_role;
GRANT ALL ON public.leads     TO service_role;
GRANT ALL ON public.emails    TO service_role;
