# SONA

A cyberpunk-themed show tracking dashboard built with Next.js and shadcn/ui.

## Features

- Track shows with detailed information (artist, date, city, venue, tickets, attendance, notes)
- Filter by attendance status and year
- Search across shows, cities, and venues (searches all years)
- Add, edit and delete shows in the app (dialogs; bottom sheet on mobile, floating + button)
- **Eventim email forwarding** — forward ticket emails to your Resend inbound address to auto-create shows
- **Daily cron job** — pings Supabase to prevent free-tier pausing and marks past `NOT YET` shows as attended
- Cloud sync across devices via Supabase
- Responsive cyberpunk UI with neon accents

## Tech Stack

- **Next.js 16** — React framework
- **TypeScript** — Type safety
- **Tailwind CSS** — Styling
- **shadcn/ui** — UI components
- **Supabase** — PostgreSQL database
- **Resend** — Inbound email webhooks (Eventim forwarding)
- **Lucide React** — Icons
- **Vercel Analytics** — Analytics

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) account (free tier)
- Optional: [Resend](https://resend.com) account for email forwarding

### Installation

1. **Clone the repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Supabase** — see [DATABASE_SETUP.md](./DATABASE_SETUP.md)

4. **Configure environment variables** — create `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here  # server-only, never expose
   APP_PASSWORD=choose-a-long-password                   # used to log in to the app

   # Optional — for Eventim email forwarding (local testing)
   RESEND_API_KEY=re_your_key_here
   RESEND_WEBHOOK_SECRET=whsec_your_secret_here
   ```

5. **Create the database table** — follow Step 5 in [DATABASE_SETUP.md](./DATABASE_SETUP.md)

6. **Start the dev server:**
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
sona/
├── app/
│   ├── api/
│   │   ├── shows/          # CRUD API for shows
│   │   ├── email/inbound/  # Resend webhook → parse Eventim emails
│   │   └── cron/keepalive/ # Daily Supabase ping + auto-attendance
│   ├── page.tsx            # Main show tracker page
│   └── layout.tsx
├── components/
│   ├── show-form-fields.tsx
│   └── ui/                 # shadcn/ui (button, card, dialog, input, …)
├── lib/
│   ├── shows.ts            # Show type and helpers
│   ├── shows-api.ts        # API client
│   ├── parse-show-from-email.ts
│   ├── supabase.ts         # Client-side Supabase
│   ├── supabase-server.ts  # Server-side Supabase (cron)
│   └── database.types.ts
├── DATABASE_SETUP.md
└── vercel.json             # Daily cron schedule
```

## Importing Data

- **Supabase Table Editor** — upload CSV directly
- **Eventim emails** — forward to your Resend receiving address (see below)

CSV format: `SHØW, DATE, DOTW (optional), CITY, VENUE, TICKET, TICKET VENDOR, TICKET LOCATION, ATTENDED, NOTE`

## Eventim Email Forwarding

1. In [Resend](https://resend.com) → **Receiving**, note your inbound address (e.g. `shows@your-id.resend.app`)
2. Create a **Webhook** pointing to `https://your-app.vercel.app/api/email/inbound` with event **`email.received`**
3. Copy the webhook signing secret
4. In Gmail, forward Eventim order emails to your Resend inbound address (manual or filter)

The app parses artist, date, city, and venue from the email and creates a show with ticket vendor **Eventim**.

## Deployment (Vercel)

1. Push to GitHub and import the project in Vercel
2. Add environment variables (Production):

   | Variable | Required | Purpose |
   |----------|----------|---------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side database access (bypasses RLS; keep secret) |
   | `APP_PASSWORD` | Yes | Password for logging in to the app; changing it logs out all devices |
   | `CRON_SECRET` | Yes | Secures daily cron (`/api/cron/keepalive`) |
   | `RESEND_API_KEY` | For email | Fetches inbound email content (Full access key) |
   | `RESEND_WEBHOOK_SECRET` | For email | Verifies Resend webhook signatures (required in production) |

3. Deploy — the cron runs daily at noon UTC (keep-alive + auto-attendance)
4. Lock down the database — run the RLS SQL in [DATABASE_SETUP.md](./DATABASE_SETUP.md#security-lock-down-the-database)

## Security

- The whole app sits behind a single password (`APP_PASSWORD`), checked in `proxy.ts`. Logging in sets an httpOnly cookie valid for a year.
- Only the server talks to Supabase, using the service role key. Row Level Security is enabled with no policies, so the public anon key can't read or write anything.
- The Resend webhook and the cron job are reachable without logging in, but are verified by their own secrets.

## Install on iPhone

Open the site in Safari or Brave → Share → **Add to Home Screen**. It then opens full-screen with its own icon.

## Build

```bash
npm run build
npm start
```

## License

Private project
