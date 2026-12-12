<div align="center">

# Game Night Live

**A real-time multiplayer TV game show studio for hosts, big-screen projectors, and mobile players.**

[![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express & WebSockets](https://img.shields.io/badge/Express_%2B_ws-Realtime-10B981?style=for-the-badge&logo=node.js&logoColor=white)](https://expressjs.com/)

Host seven authentic broadcast-style shows with QR-code phone joining, live WebSocket synchronization, AI-generated question boards, synthesized studio sound effects, and dedicated Projector Mode.

</div>

---

## Game Modes

Each show has its own dedicated **Dashboard & Game Library**, TV-authentic colorway across host, projector, and player devices, animated **How to Play** walkthrough with synced voiceover, and live **Winners Podium** with Excel & PDF match exports.

| Mode | Format & Highlights | Scoring |
| --- | --- | --- |
| **Jeopardy** | Configurable categories & clues, hidden Daily Doubles, Identification / Multiple Choice / True-False / Fill-in-the-Blank types, wireless phone buzzers, and timed Steal Windows. | Philippine Peso (`₱`) |
| **Family Feud** | Volunteer Initial Participants for exclusive Face-Off buzzers, second-chance face-offs, phone Play/Pass choices, timerless main & steal rounds, and a 3-stage blind Fast Money finale (Team Voting → Sequential P1/P2 Run → Host Reveal). | Points (`pts`) |
| **Who Wants to Be a Millionaire** | Fastest Finger First race for the Hot Seat, 15-rung ladder up to `₱1,000,000` with two Safe Havens, and classic lifelines (`50:50`, timed `Phone a Friend`, and live player-voted `Ask the Audience`). | Philippine Peso (`₱`) |
| **The Floor** | Host-managed contestant roster (no phone login required), 12+ category squares + AI category builder, alternating dual countdown clocks (configurable from `45s`), and `-3s` Pass penalties. | Philippine Peso (`₱`) |
| **3D Roulette Bingo** | Bright daylight Bingo Hall theme, interactive 3D tumbling ball cage with persistent ball history, guaranteed unique phone cards with replayable Card Codes, multi-round pattern setup (Line, 4 Corners, Blackout, and more), and false-Bingo penalty replacement. | Philippine Peso (`₱`) |
| **Deal or No Deal** | Side-staged personal briefcase, 3D metallic hinge opening with proportionate cheers/groans, 3-ring Banker call with deep male voiceover & round-scaled offers, plus **Original Solo**, **The Syndicate** (co-op voting), and **Briefcase Battle** modes. | Philippine Peso (`₱`) |
| **Are You Smarter Than a 5th Grader?** | Classroom chalkboard theme, 10 curriculum tiles across Grades 1–5 (24 elementary subcategories), turn-based tile picking, simultaneous timed answers, Sudden Death elimination, 1x private **Cheat** classmate whisper, and a `+500 pts` **6th Grade Final Round**. | Points (`pts`) |

---

## Core Platform Features

- **Real-Time WebSocket Engine (`ws`)** — Instant state sync between the Host Console, Projector View, and every connected player's mobile controller via 6-digit PIN or QR code (`/?pin=XXXXXX`).
- **Dedicated Projector Mode (`/?mode=projector&pin=XXXXXX`)** — Separate browser-tab display designed to fit cleanly on stage screens without leaking hidden host answer keys.
- **Gemini AI Content Generator** — Server-side `/api/ai/*` endpoints using `@google/genai` to generate custom Jeopardy boards, Family Feud surveys & Fast Money prompts, Millionaire ladders, and The Floor categories.
- **Studio Sound & Voiceover Engine** — Built-in Web Audio API soundboard (music toggle, applause, buzzers, strikes, dramatic reveals, roulette spin) plus browser Speech Synthesis for the Banker and How to Play tutorials.
- **Match History & Exports** — Persistent match archive with one-click **Excel (`.xlsx`)** and **PDF** leaderboard export, plus PIN-protected Admin Reset (`ADMIN_PINCODE`).

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion, QRCode.react, Canvas Confetti, SheetJS (`xlsx`), jsPDF
- **Backend:** Node.js (`>=22.18.0`), Express 4, WebSockets (`ws`), `@google/genai`
- **Build & Tooling:** Vite 8, `tsx`

---

## Getting Started (Local Development)

### 1. Prerequisites

- **Node.js `>=22.18.0`**
- Optional: A **Gemini API Key** (only needed for AI-generated custom game boards; all built-in presets and live gameplay work without it).

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in any values you need:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional (for AI generation) | Google Gemini API key used server-side for generating custom boards. |
| `PORT` | No (default `3000`) | HTTP + WebSocket server port. |
| `APP_URL` | No | Public URL of your deployed app. |
| `CORS_ORIGIN` | No | Comma-separated allowed origins when hosting frontend & backend separately. |
| `VITE_API_URL` | No | Backend base URL for split frontend deployments (e.g., Vercel → Render). |
| `ADMIN_PINCODE` | No (default `9611`) | Admin pincode used to unlock protected games or reset Match History. |

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Game templates and match history are automatically seeded into `data/stagepulse-db.json` on first run.

---

## Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Start Express + Vite middleware + WebSocket server on port `3000` |
| `npm run build` | Build production frontend bundle into `dist/` |
| `npm start` | Serve production build (`NODE_ENV=production node server.ts`) |
| `npm run lint` | Run strict TypeScript type-checking (`tsc --noEmit`) |

---

## Deployment

### Single-Service Full-Stack (Render / Railway / Fly / VPS)

This project includes a [`render.yaml`](./render.yaml) blueprint ready for one-click deployment:

- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start` (`NODE_ENV=production`)
- **Health Check:** `/api/health`

### Split Deployment (Vercel Frontend + Render Backend)

A [`vercel.json`](./vercel.json) SPA rewrite config is included if you host the Vite frontend on Vercel and point `VITE_API_URL` to your Render WebSocket/Express backend (with `CORS_ORIGIN` set to your Vercel domain).

---

## Project Structure

```text
├── server.ts                 # Express API, WebSocket game hub & state projections
├── server/
│   ├── dondEngine.ts         # Deal or No Deal state machine (Original, Syndicate, Battle)
│   ├── smarter5thEngine.ts   # Are You Smarter Than a 5th Grader? state machine
│   ├── gemini.ts             # Server-side @google/genai generators with retry & fallback
│   └── store.ts              # JSON persistence & built-in preset game library
├── src/
│   ├── App.tsx               # App shell, navigation, lobby & live session router
│   ├── types.ts              # Shared TypeScript interfaces for all 7 game modes
│   ├── components/           # Mode arenas, player phone views, projector, modals & podium
│   ├── data/                 # Built-in The Floor & Smarter Than a 5th Grader question banks
│   └── utils/                # Sound engine, Bingo cards, DOND math, formatting & exports
├── render.yaml               # Render web service blueprint
├── vercel.json               # Vercel SPA rewrite rules
└── .env.example              # Environment variable template
```
