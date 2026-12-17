<div align="center">

<br />

# GAME NIGHT LIVE

### *Turn Any Room Into a Broadcast TV Studio*

[![React 19](https://img.shields.io/badge/React-19-0EA5E9?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-2563EB?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22.18%2B-10B981?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![WebSockets](https://img.shields.io/badge/Realtime-WebSockets-F59E0B?style=for-the-badge&logo=socket.dot.io&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)

<p>
  <strong>Eight TV-authentic multiplayer party &amp; game shows</strong> synchronized in real time between a <strong>Host Console</strong>, a clean <strong>Projector Screen</strong>, and unlimited <strong>Mobile Phone Controllers</strong> via QR code.
</p>

[Game Modes](#-8-studio-game-modes) • [Platform Highlights](#-platform-highlights) • [Local Setup](#-local-development) • [Deploy to Render & Vercel](#-deploying-to-render--vercel-beginner-guide)

<br />

</div>

---

## 🎬 8 Studio Game Modes

Every show comes with its own broadcast stage aesthetic, synthesized studio music & sound cues, interactive **How to Play** briefing, and a **Winners Podium** with one-click Excel (`.xlsx`) & PDF exports.

<table>
  <thead>
    <tr>
      <th width="22%">Show</th>
      <th width="63%">Stage Format &amp; Signature Mechanics</th>
      <th width="15%" align="center">Scoring</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>⚡ Jeopardy</strong></td>
      <td>Custom category boards, hidden <strong>Daily Doubles</strong>, Identification / Multiple Choice / True-False / Fill-in-the-Blank clues, wireless phone buzzers, and timed steal windows.</td>
      <td align="center"><code>₱</code> Peso</td>
    </tr>
    <tr>
      <td><strong>🎙️ Family Feud</strong></td>
      <td>Exclusive volunteer <strong>Face-Off</strong> buzzers, second-chance duels, phone Play/Pass choices, timerless main &amp; steal rounds, and a 3-stage blind <strong>Fast Money</strong> finale.</td>
      <td align="center"><code>pts</code></td>
    </tr>
    <tr>
      <td><strong>💎 Who Wants to Be a Millionaire</strong></td>
      <td><strong>Fastest Finger First</strong> hot-seat qualifier, 15-rung ladder up to <code>₱1,000,000</code> with Safe Havens, plus classic <code>50:50</code>, <code>Phone a Friend</code>, and live player-voted <code>Ask the Audience</code>.</td>
      <td align="center"><code>₱</code> Peso</td>
    </tr>
    <tr>
      <td><strong>🟦 The Floor</strong></td>
      <td>100% picture-based head-to-head duels across <strong>18 categories &amp; 908 curated visuals</strong> (real photography, 56 World Flags, and 52 text-free Brand Emblems), alternating chess clocks, and <code>-3s</code> Pass penalties.</td>
      <td align="center"><code>₱</code> Peso</td>
    </tr>
    <tr>
      <td><strong>🎱 3D Roulette Bingo</strong></td>
      <td>Daylight Bingo Hall theme with an enlarged <strong>3D tumbling ball cage</strong>, deterministic unique shareable card codes, multi-round patterns (Line, 4 Corners, X, Blackout), and false-Bingo penalty cards.</td>
      <td align="center"><code>₱</code> Peso</td>
    </tr>
    <tr>
      <td><strong>💼 Deal or No Deal</strong></td>
      <td>Side-staged personal briefcase, 3D metallic hinge reveals with crowd cheers/groans, 3-ring voiced Banker calls, plus <strong>Original Solo</strong>, <strong>The Syndicate</strong> (co-op voting), and <strong>Briefcase Battle</strong> modes.</td>
      <td align="center"><code>₱</code> Peso</td>
    </tr>
    <tr>
      <td><strong>🎓 Are You Smarter Than a 5th Grader?</strong></td>
      <td>Sequential <strong>Grades 1 → 5</strong> plus <strong>6th Grade Final</strong> across three deep banks (<strong>Elementary</strong>, <strong>Agriculture</strong>, and <strong>All About the Philippines</strong>), 4-category live phone voting every round, survival tracking, and 1x <strong>Cheat</strong> peek.</td>
      <td align="center"><code>pts</code></td>
    </tr>
    <tr>
      <td><strong>🐺 Mafia &amp; Werewolf</strong></td>
      <td>Supports <strong>5–20+ players</strong> with dual <strong>Mafia / Werewolf</strong> themes, <strong>AI Voice Narrator</strong> + live subtitles, secret night actions (Mafia, Doctor/Bodyguard, Detective/Seer, Vigilante/Hunter, Jester/Tanner), discussion timer, itemized public vote reveals, and phone reconnect recovery.</td>
      <td align="center">Survival</td>
    </tr>
  </tbody>
</table>

---

## ✨ Platform Highlights

- **📱 Zero-Install QR Phone Joining** — Players scan the lobby QR code or enter the 6-digit PIN (`/?pin=XXXXXX`) on any mobile browser. No app store download or sign-up required.
- **📽️ Dual-Screen Projector Mode** — Launch `/?mode=projector&pin=XXXXXX` on a TV or projector so players see dramatic reveals, animations, and timers while hidden host answers stay private on the host console.
- **🤖 Gemini AI Board Studio** — Generate fresh Jeopardy boards, Family Feud surveys, Millionaire ladders, and custom The Floor categories via server-side `/api/ai/*` endpoints (`GEMINI_API_KEY`).
- **🔊 Game-Show Music & Voice Synthesis** — Tailored background loops, buzzers, strikes, roulette chimes, Banker calls, and a dramatic Night/Day narrator powered by the Web Audio API & Web Speech API.
- **📊 Match Archive & Exports** — Persistent match history stored locally in JSON with PIN-locked game editing, **Admin Reset** (`ADMIN_PINCODE`), and instant **Excel (`.xlsx`)** / **PDF** result downloads.

---

## 🏗️ Architecture

```text
  ┌──────────────────────────┐         HTTPS + WSS          ┌─────────────────────────────┐
  │   Vercel (Frontend SPA)  │ ───────────────────────────▶ │   Render (Express + ws)     │
  │  React 19 + Tailwind v4  │   VITE_API_URL / CORS_ORIGIN │  Game Engines & Photo Cache │
  └──────────────────────────┘                              └─────────────────────────────┘
                ▲                                                          │
                │   Or run both together as ONE Render Web Service!        ▼
                └─────────────────────────────────────────────  data/stagepulse-db.json
```

<details>
<summary><strong>Explore Project Structure</strong></summary>

```text
├── server.ts                  # Express API, WebSocket hub, CORS & production static server
├── server/
│   ├── dondEngine.ts          # Deal or No Deal state machine (Original, Syndicate, Battle)
│   ├── mafiaEngine.ts         # Mafia & Werewolf night/day/voting engine
│   ├── smarter5thEngine.ts    # Are You Smarter Than a 5th Grader? grade-by-grade engine
│   ├── floorPhotoService.ts   # Wikimedia thumbnail proxy & disk cache (/api/floor-photo)
│   ├── floorPhotoManifest.json# 800 curated high-res photo keys across 16 Floor categories
│   ├── gemini.ts              # Server-side @google/genai generators with retry & fallback
│   └── store.ts               # JSON persistence & built-in showcase presets
├── src/
│   ├── App.tsx                # App shell, navigation, lobby & live session router
│   ├── types.ts               # Shared TypeScript interfaces for all 8 game modes
│   ├── components/            # Show arenas, phone views, 3D bingo cage, modals & podium
│   ├── data/                  # Floor presets (908 items) & 5th Grader curriculum banks
│   └── utils/                 # API resolver, soundboard, Bingo cards, Mafia & export helpers
├── render.yaml                # Render deployment blueprint
├── vercel.json                # Vercel SPA build & rewrite configuration
└── .env.example               # Environment variables reference
```

</details>

---

## 💻 Local Development

### Prerequisites

- **Node.js `>= 22.18.0`** ([nodejs.org](https://nodejs.org/))
- *(Optional)* A **Google Gemini API Key** for AI board generation — all 8 shows and built-in presets work without it.

### Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env

# 3. Start both the Express/WebSocket backend and Vite frontend on port 3000
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser. Showcase games are automatically seeded in `data/stagepulse-db.json` on first startup.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start development server (Express + Vite + WebSockets) on port `3000` |
| `npm run build` | Compile optimized frontend bundle into `dist/` |
| `npm start` | Start production server (`NODE_ENV=production node server.ts`) |
| `npm run lint` | Run strict TypeScript checks (`tsc --noEmit`) |

---

## 🚀 Deploying to Render & Vercel (Beginner Guide)

Because **Vercel** hosts static/serverless websites (which cannot keep long-lived WebSocket rooms open) and **Render** runs persistent Node.js + WebSocket servers (`ws`), you have two great options:

- **Option A (Recommended for Vercel + Render):** Host the **backend** on **Render** and the **frontend** on **Vercel**.
- **Option B (Simplest — 1 Service Only):** Host **both** frontend and backend together on **Render** using the included `render.yaml`.

### Step 1 — Upload Your Code to GitHub

1. Create a free account at **[github.com](https://github.com)** if you do not have one yet.
2. Create a new repository (for example, `game-night-live`) and push your project files to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Game Night Live"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/game-night-live.git
   git push -u origin main
   ```

### Step 2 — Deploy the Backend on Render

1. Sign up or log in at **[dashboard.render.com](https://dashboard.render.com)** (you can sign in with GitHub).
2. Click **New +** → **Web Service** → connect your `game-night-live` GitHub repository.
3. Render automatically reads `render.yaml`, or verify these settings manually:
   - **Runtime:** `Node`
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Open the **Environment** tab and add:
   | Key | Value |
   | --- | --- |
   | `NODE_VERSION` | `22.18.0` |
   | `NODE_ENV` | `production` |
   | `GEMINI_API_KEY` | *(Optional)* Your Gemini API key for AI game generation |
   | `ADMIN_PINCODE` | *(Optional)* Custom 4-digit admin PIN (defaults to `9611`) |
   | `CORS_ORIGIN` | Leave blank for now — we will paste your Vercel URL here in Step 4! |
5. Click **Deploy Web Service** and wait until the status turns **Live**.
6. Copy your new Render URL from the top of the page (e.g., `https://gamenight-live-backend.onrender.com`).

> **Tip:** You can visit `https://YOUR-RENDER-URL.onrender.com/api/health` in your browser — you should see `{"ok":true,...}`.

### Step 3 — Deploy the Frontend on Vercel

1. Sign up or log in at **[vercel.com](https://vercel.com)** with GitHub.
2. Click **Add New…** → **Project** → **Import** your `game-night-live` repository.
3. Leave the build settings at their defaults (`vercel.json` is detected automatically):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Expand **Environment Variables** before deploying and add:
   | Name | Value |
   | --- | --- |
   | `VITE_API_URL` | Your Render URL **with no trailing slash**, e.g. `https://gamenight-live-backend.onrender.com` |
5. Click **Deploy**. Once finished, copy your Vercel site URL (e.g., `https://game-night-live.vercel.app`).

### Step 4 — Connect Vercel & Render (CORS)

1. Go back to your **Render** service → **Environment** tab.
2. Set `CORS_ORIGIN` to your exact Vercel URL (e.g., `https://game-night-live.vercel.app`). *(If you have multiple domains, separate them with commas.)*
3. Set `APP_URL` to your Vercel URL as well, then click **Save Changes** (Render will redeploy in ~30 seconds).
4. Open your Vercel URL, launch any show, and scan the QR code with your phone!

> **Important Notes on Render's Free Plan:**
> - **Cold Starts:** Render Free instances sleep after 15 minutes of inactivity, so the very first request after a break can take ~30–60 seconds to wake up.
> - **Ephemeral Disk:** Custom-created games and Match History are saved in `data/stagepulse-db.json`, which resets when Render redeploys or spins down unless you attach a Render Persistent Disk mounted at `/opt/render/project/src/data`. Built-in showcase games are always restored automatically.

---

## 🔧 Environment Variables

| Variable | Where to Set | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | Vercel (Frontend) | *empty* | Backend Render URL (e.g., `https://your-app.onrender.com`) so REST & WebSockets route to Render |
| `CORS_ORIGIN` | Render (Backend) | *empty (all)* | Comma-separated allowed frontend URLs (e.g., `https://your-app.vercel.app`) |
| `GEMINI_API_KEY` | Render (Backend) | *empty* | Optional Google Gemini key for AI board/survey generation |
| `ADMIN_PINCODE` | Render (Backend) | `9611` | PIN for unlocking protected games and resetting Match History |
| `APP_URL` | Render (Backend) | *empty* | Public application URL |
| `PORT` | Render (Backend) | `3000` | Port Express & WebSockets listen on (Render sets this automatically) |

---

<div align="center">

Built for unforgettable live game nights, classrooms, and watch parties.

</div>
