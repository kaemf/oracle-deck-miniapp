[English](README.md) | **Українська**

# Oracle Deck — AI Таро Telegram-бот та React Mini App

Full-stack платформа **Telegram-бота та двох Telegram Mini App інтерфейсів** на базі **TypeScript / Telegraf / Express**, **OpenAI (`gpt-4o-mini`)**, **Redis** (FSM-стани користувачів), **MongoDB** (керування промо-комбінаціями) та **React + Vite** (`taroReact`) з анімованими розкладами.

Важкі бінарні медіа (`~216 МБ` `.mp4` відео розкладів та рунних PNG-спрайтів) винесені за межі Git у `media/` (зберігаються в окремому приватному бекапі) і за замовчуванням автоматично замінюються легкими заглушками, тож проєкт компілюється, запускається та працює «з коробки».

---

## Архітектура

```mermaid
flowchart LR
    TG["Telegram Client"] <-->|"FSM-команди бота"| BOT["Telegraf Bot Engine<br/>(src/main.ts)"]
    TG <-->|"Classic & React Mini Apps"| WEB["Express WebApp Server<br/>(/webapp, /taroapp, /api/*)"]
    WEB -->|"Резолвер медіа та заглушки"| MEDIA["Media Middleware<br/>(MEDIA_DIR -> SVG/MP4 Placeholders)"]
    BOT <-->|"FSM та вибір розкладу"| REDIS[("Redis")]
    WEB <-->|"Синхронізація стану"| REDIS
    WEB & BOT <-->|"Промо-комбінації"| MONGO[("MongoDB")]
    WEB -->|"AI-трактування"| OPENAI["OpenAI API<br/>(gpt-4o-mini)"]
```

---

## Основні можливості

- **Два інтерфейси Telegram Mini App:**
  - **`/webapp`** — класичний інтерактивний розклад та вибір із 12 рун на HTML/CSS/JS.
  - **`/taroapp`** — React + TypeScript + Vite SPA (`taroReact/`) із трьома типами розкладів («Піраміда Любові», «Повна чаша», «Три карти»), фокусуванням на картах та посимвольним виведенням тексту.
- **API AI-передбачень (`/api/getPrediction`):** генерація трактувань карт і розкладів через OpenAI Chat Completions (`gpt-4o-mini`).
- **Адмін-панель промо-кодів (`/post`, `/show`, `/adm`):** FSM-сценарії в Telegram для створення, лімітування та перемикання платного/безкоштовного доступу в MongoDB.
- **Винесені медіа та безпечні заглушки (`src/base/media.ts`):**
  - При змонтованій папці `MEDIA_DIR` віддає оригінальні відео та зображення.
  - За їх відсутності автоматично підставляє мінімальний валідний `placeholder-video.mp4` (`900 Б`), векторний `placeholder-card.svg` і текстовий фоллбек у Telegram без падіння з `ENOENT`.

---

## Швидкий старт

```bash
docker compose up -d
cp .env.example .env

# Backend
npm install
npm run typecheck
npm run build

# React Mini App (збирається у src/base/public/dist)
cd taroReact && npm install && npm run build && cd ..

npm start
```

Детальна схема зовнішніх медіа описана в [media/README.md](media/README.md). Healthcheck: `GET /health`.

---

## Ліцензія

MIT — див. [LICENSE](./LICENSE).
