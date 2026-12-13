# ErasMate Santander — Interactive Pilot Web App

Mobile-first zero-friction web pilot built for live QR demos in class, faithfully translating the editorial visual system of **Team 1: ErasMate Santander** (warm paper `#FAF7F0`, cobalt `#0038A8`, deep navy `#002366`, sky blue `#93B7DF`, poster red `#D32F2F`, Courier monospace + clean sans-serif).

## Features Included

1. **Zero-Friction 2-Tap Onboarding**:
   - Instant entry as **Anna (22, Erasmus · UNEAT)** or **Marco (21, Local · UC)** with their real avatars from the presentation, or **5-second custom profile** saved in `localStorage`.
   - Instant **EN / ES** toggle in the header.
2. **People Match & Finder**:
   - Dynamic affinity `%` recalculated in real time as interests change, filterable by All / Erasmus / Local UC-UNEAT, with 1-tap jump into chat.
3. **Chat + In-App AI Translator + Modo Trámites**:
   - Multilingual threads (`ES`, `IT`, `DE`, `FR`, `EN`) with instant per-bubble **Translate** toggle, simulated native-language replies, and an expandable **Admin / Trámites Mode** (`Empadronamiento`, `Tarjeta TUS`, `Secretaría UNEAT/UC`, `RENFE/FEVE`, `TSE`).
4. **ESN Santander Events + Live Launch Party**:
   - Interactive RSVP with scannable **Digital QR Boarding Pass** (`qrcode.react`) and real-time guest list on **ErasMate Launch Party — UNEAT**.
5. **Explore Santander (Illustrated Offline SVG Map + Partner Discounts)**:
   - Custom Santander Bay poster map (100% offline-proof) with clickable pins (`UNEAT`, `UC`, `Centro Botín`, `Cañadío`, `Puertochico`, `El Sardinero`, `Palacio de la Magdalena`, `TUS/FEVE/RENFE`) and partner discounts with live 15-minute redemption timers.
6. **10-Second Beta Testing Survey + Live Presenter Dashboard (`/results`)**:
   - Students rate the pilot from the header pill; presenters project `/results` at the end of the talk to display live classroom metrics, bar chart, guest list, and QR code.

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` for the mobile app and `http://localhost:5173/results` for the Presenter Live Results board.

---

## Optional: Activate Multi-Phone Live Sync with Supabase (2 minutes)

Without `.env` keys, the app works 100% in **Local Demo Mode** (persisting locally and syncing across browser tabs via `BroadcastChannel`).

To sync **Launch Party RSVPs** and **Beta Testing votes** live across all classmates' phones:

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase and run the full contents of [`supabase-schema.sql`](./supabase-schema.sql).
3. Copy your **Project URL** and **anon public key** from *Project Settings → API*.
4. Create a `.env` file (or add them as Environment Variables in Vercel / Netlify):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

5. Restart `npm run dev` or redeploy — the header badge automatically switches to **LIVE SYNC**.

---

## Deploy in 1 Minute (Vercel or Netlify)

- **Vercel**: Push this repo to GitHub and import into Vercel (`vercel.json` is already configured for `/results` SPA routing).
- **Netlify**: Import repo (`netlify.toml` is already configured for SPA redirects).
