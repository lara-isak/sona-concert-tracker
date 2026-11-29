# Database Setup Guide

This guide will help you set up Supabase (a free PostgreSQL database) to enable syncing across all your devices and browsers.

## Step 1: Create a Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up for a free account (no credit card required)
3. Create a new project
4. Choose a name and database password (save this password!)
5. Select a region close to you
6. Wait for the project to be created (takes ~2 minutes)

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. You'll see:
   - **Project URL**: This is your project URL. If you don't see it directly, it's in the format `https://<project-id>.supabase.co`
   - **Project ID**: If you only see the Project ID, your URL is `https://<your-project-id>.supabase.co`
   - **API Key**: Look for one of these (they're all the same thing, just different names):
     - **Publishable key** (recommended - this is what you want!)
     - **anon key** or **anon public** key
     - **public key**
     - It's the one that starts with `eyJ...` and is safe to use in client-side code

**Important**: 
- ✅ **Use the Publishable key** (or anon/public key) - this is safe for client-side use
- ❌ **DO NOT use the service_role key** - that's secret and should never be exposed in the browser

**Note**: If you only see the Project ID, you can construct the URL like this:
- If your Project ID is `abcdefghijklmnop`, your URL is `https://abcdefghijklmnop.supabase.co`

## Step 3: Set Up Environment Variables

1. Create a `.env.local` file in the root of your project (if it doesn't exist)
2. Add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
APP_PASSWORD=choose-a-long-password
```

**Important:** 
- Replace `your_project_url_here` with your Project URL (or construct it from Project ID)
- Replace `your_service_role_key_here` with the **service_role** (secret) key from **Settings → API**. It is only used on the server and must never be exposed in client code or committed.
- `APP_PASSWORD` is the password you'll use to log in to the app

## Step 4: Install Dependencies

From the project root:

```bash
npm install
```

## Step 5: Create the Database Table

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the SQL below, then click **Run** (or press Cmd/Ctrl + Enter)
4. You should see "Success. No rows returned"

```sql
CREATE TABLE IF NOT EXISTS public.shows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  show TEXT NOT NULL,
  date DATE NOT NULL,
  city TEXT NOT NULL,
  venue TEXT NOT NULL,
  ticket TEXT NOT NULL CHECK (ticket IN ('YES', 'NO')),
  ticket_vendor TEXT NOT NULL DEFAULT '',
  ticket_location TEXT NOT NULL DEFAULT '',
  attendance TEXT NOT NULL CHECK (attendance IN ('YES', 'NO', 'NOT YET', 'CANCELLED', 'POSTPONED')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shows_date ON public.shows (date);
CREATE INDEX IF NOT EXISTS idx_shows_city ON public.shows (city);
CREATE INDEX IF NOT EXISTS idx_shows_attendance ON public.shows (attendance);
```

## Step 6: Verify Setup

1. In Supabase dashboard, go to **Table Editor**
2. You should see a `shows` table
3. The table should be empty initially

## Step 7: Test the App

1. Start your development server: `npm run dev`
2. Open the app in your browser
3. Try adding a show - it should save to the database
4. Check the Supabase **Table Editor** - you should see your show there!

## Step 8: Deploy to Vercel

When deploying to Vercel:

1. Go to your Vercel project settings
2. Navigate to **Environment Variables**
3. Add at minimum:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `CRON_SECRET` — random string; secures the daily cron that keeps your free-tier Supabase project active and auto-marks past shows as attended
4. If you use Eventim email forwarding, also add `RESEND_API_KEY` and `RESEND_WEBHOOK_SECRET` (see [README.md](./README.md#eventim-email-forwarding))
5. Redeploy your app

For the full environment variable list, see [README.md — Deployment](./README.md#deployment-vercel).

## Troubleshooting

### "Missing Supabase environment variables" error
- Make sure `.env.local` exists in the root directory
- Check that the variable names are exactly: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Restart your dev server after adding environment variables

### "Failed to fetch shows" error
- Check that you've created the `shows` table (Step 5)
- Verify your Supabase URL and key are correct
- Check the browser console for more detailed error messages

### Data not syncing
- Make sure you're using the same Supabase project on all devices
- Check that environment variables are set correctly on all deployments

## Security: lock down the database

The app only talks to Supabase from the server, using the service role key (which bypasses RLS). Lock the table so the public anon key can't read or write anything. Run this in the **SQL Editor** *after* the app is deployed with `SUPABASE_SERVICE_ROLE_KEY` set:

```sql
-- Enable RLS and remove every existing policy on the shows table
ALTER TABLE public.shows ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p record;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'shows' LOOP
    EXECUTE format('DROP POLICY %I ON public.shows', p.policyname);
  END LOOP;
END $$;

-- Belt and braces: the public roles get no table privileges at all
REVOKE ALL ON public.shows FROM anon, authenticated;
```

With RLS on and no policies, only the service role can access the table.

**Never expose the service_role key** - it's a secret that must only be used on the server side.

## Next Steps (Optional)

- Add data validation and constraints
- Set up backups
- See [README.md](./README.md) for Eventim email forwarding setup

