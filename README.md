**English** | [Українська](README.uk.md)

# Oracle Deck — AI Tarot Telegram Bot & React Mini App

Full-stack **Telegram Bot + dual Telegram Mini App** platform combining a **TypeScript / Telegraf / Express** backend, **OpenAI (`gpt-4o-mini`)** card & spread interpretations, **Redis** per-user FSM state, **MongoDB** combination/promo management, and a **React + Vite** animated spread client (`taroReact`).

Large binary media assets (`~216 MB` of `.mp4` card animations and rune sprites) are externalized outside Git into `media/` (archived separately) and replaced automatically by lightweight runtime placeholders so the application compiles, starts, and runs cleanly out of the box.

---

## Architecture

```mermaid
flowchart LR
    TG["Telegram Client"] <-->|"FSM Bot Commands"| BOT["Telegraf Bot Engine<br/>(src/main.ts)"]
    TG <-->|"Classic & React Mini Apps"| WEB["Express WebApp Server<br/>(/webapp, /taroapp, /api/*)"]
    WEB -->|"Asset Resolution & Fallbacks"| MEDIA["Media Middleware<br/>(MEDIA_DIR -> SVG/MP4 Placeholders)"]
    BOT <-->|"User FSM & Selections"| REDIS[("Redis")]
    WEB <-->|"Spread State Sync"| REDIS
    WEB & BOT <-->|"Promo Combinations"| MONGO[("MongoDB")]
    WEB -->|"Tarot Interpretations"| OPENAI["OpenAI API<br/>(gpt-4o-mini)"]
```

---

## Key Features

- **Dual Telegram Mini App Interfaces:**
  - **`/webapp`** — Classic HTML/CSS/JS interactive spread & 12-rune selector.
  - **`/taroapp`** — React + TypeScript + Vite SPA (`taroReact/`) supporting **Love Pyramid**, **Full Cup**, and **Three Cards** spreads with focus zoom and typewriter interpretation output.
- **OpenAI Prediction API (`/api/getPrediction`):** Generates contextual card-of-the-day and multi-card spread interpretations via OpenAI Chat Completions.
- **Admin Promo & Access Engine (`/post`, `/show`, `/adm`):** Telegram FSM workflow for creating, toggling paid/free status, and tracking redemption quotas for numeric access codes stored in MongoDB.
- **Externalized Media & Graceful Placeholders (`src/base/media.ts`):**
  - Serves production assets from `MEDIA_DIR` when mounted.
  - Automatically falls back to a tiny bundled `placeholder-video.mp4` (`900 B`) and `placeholder-card.svg` (and text-only Telegram `/start` fallback) when media files are absent.

---

## Project Structure

```text
.
├── src/
│   ├── main.ts                      # Telegraf entry point & admin FSM handlers
│   ├── base/
│   │   ├── config.ts                # Centralized environment config
│   │   ├── media.ts                 # MEDIA_DIR resolver, Express fallbacks & Telegram helper
│   │   ├── architecture.ts          # FSM message dispatcher middleware
│   │   ├── databaseOperation.ts     # MongoDB combination CRUD operations
│   │   ├── requests.ts              # Express routes (/webapp, /taroapp, /api/*)
│   │   ├── init.ts                  # Redis, MongoDB, Telegraf & Express bootstrap
│   │   ├── init/                    # initWeb.ts (HTTP/HTTPS + /health), mongoConnect.ts
│   │   ├── assets/                  # Lightweight fallback SVG & MP4 placeholders
│   │   └── public/                  # Static Mini App HTML/JS & built React dist/
│   └── data/                        # FSM states, keyboards, spread config & link helper
├── taroReact/                       # React + TypeScript + Vite Mini App frontend
├── media/                           # External binaries (gitignored; see media/README.md)
├── docker-compose.yml               # MongoDB 7 + Redis 7 services
├── .env.example
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 7+ and Redis 7+ (or `docker compose up -d`)
- Telegram Bot token (`@BotFather`) and OpenAI API key

### 1. Start Databases & Configure Env

```bash
docker compose up -d
cp .env.example .env
```

Fill in `BOT_TOKEN`, `OPENAI_API_KEY`, and `WEB_APP_URL` in `.env`. To mount production visuals instead of placeholders, place files into `./media` per [media/README.md](media/README.md).

### 2. Install Dependencies & Build

```bash
# Backend
npm install
npm run typecheck
npm run build

# React Mini App (outputs directly to src/base/public/dist)
cd taroReact
npm install
npm run build
cd ..
```

### 3. Run

```bash
npm run dev   # development (ts-node)
npm start     # production (dist/main.js)
```

Health check endpoint: `GET /health`.

---

## License

MIT — see [LICENSE](./LICENSE).
