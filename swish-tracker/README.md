# Swish Expansion Tracker

Live pipeline dashboard for tracking kitchen site expansion across Noida, Gurgaon, and Delhi.

---

## Deploy to Vercel (shareable link in ~5 minutes)

### Step 1 — Install Node.js (if you haven't already)
Download from: https://nodejs.org — install the LTS version.

### Step 2 — Upload this folder to GitHub
1. Go to https://github.com and create a free account
2. Click "New repository" → name it `swish-tracker` → create
3. Upload the `swish-tracker` folder contents (drag and drop into GitHub)

### Step 3 — Deploy to Vercel
1. Go to https://vercel.com → sign up with your GitHub account
2. Click "Add New Project" → import `swish-tracker`
3. Leave all settings as default → click **Deploy**
4. In ~2 minutes you get a link like: `https://swish-tracker-xyz.vercel.app`
5. **Share that link with your team** — anyone with the link can view and update the dashboard

---

## Run locally (for development)

```bash
cd swish-tracker
npm install
npm run dev
```

Open http://localhost:3000

---

## Phase 2 Roadmap

### Add a real database (so data persists for all users)

Currently data is saved in the browser's localStorage — each device has its own copy.
To make it truly shared/live across devices:

1. Create a free **Supabase** account at https://supabase.com
2. Create a project → get your `SUPABASE_URL` and `SUPABASE_ANON_KEY`
3. Add to Vercel: Settings → Environment Variables
4. Replace `localStorage` in `lib/store.ts` with Supabase calls

This can be done in ~2 hours by a developer.

### Add WhatsApp Live Tracker

Requires a small Node.js server (can run on a cheap VPS like Hetzner for ~₹500/mo):

1. `npm install whatsapp-web.js express`
2. Start the server → scan QR code with your phone
3. Configure which groups to monitor
4. Messages are sent to Supabase → dashboard auto-updates

See the WhatsApp tab in the dashboard for the full guide.

---

## Pipeline Stages (in order)

1. Site Scoping
2. Property Form Filling
3. Site Feasibility Report
4. Network Design Approval
5. Last Mile Approval
6. Design Approval
7. Kitchen Ops Approval
8. Design Layout
9. LOI Signed
10. Document Collection
11. Legal Review
12. Agreement Draft
13. Sent to Landlord
14. Landlord Comments
15. Agreement Signed
16. Kitchen Go-Live

---

## Tech Stack

- **Next.js 14** — React framework
- **Tailwind CSS** — styling
- **localStorage** — data persistence (Phase 1)
- **Supabase** — cloud database (Phase 2)
- **whatsapp-web.js** — WhatsApp integration (Phase 2)
