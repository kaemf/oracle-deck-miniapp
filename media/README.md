# Media Assets (Not Tracked in Git)

Large binary media assets (43 original files totaling ~216 MB: `.mp4` spread animations, rune PNG sprites, onboarding photo) are intentionally excluded from this public repository via `.gitignore` (`media/*`, `!media/README.md`) and archived separately in a private backup repository (`oracle-deck-media-backup`).

When deploying with production content, copy or mount your assets into `media/` (or set `MEDIA_DIR` in `.env`) matching this layout:

```text
media/
├── content-background/
│   ├── card_opening.mp4
│   ├── closed_card_background.mp4
│   └── open_card_background.mp4
├── content-rounes/
│   └── 1.png, 1_.png ... 12.png, 12_.png
├── rasklad/
│   └── love/
│       ├── opening1.mp4 ... opening7.mp4
│       └── opened1.mp4 ... opened7.mp4
├── start/
│   └── start_media_send.jpg
└── web-content/
    └── bad-text.png
```

## Graceful Placeholder Behavior

When an asset is absent in `MEDIA_DIR`:

- **Express Mini App (`src/base/media.ts`)** serves a bundled minimal valid MP4 (`src/base/assets/placeholder-video.mp4`, 900 bytes) for `.mp4`/`.mov`/`.webm` requests and an inline SVG card (`src/base/assets/placeholder-card.svg`) for `.png`/`.jpg`/`.webp`/`.svg` requests, logging each missing asset once.
- **Telegram Bot (`replyWithMediaPhoto`)** logs a warning and falls back to sending the text caption with the inline WebApp keyboard instead of throwing `ENOENT`.
- **React WebApp (`taroReact/src/App.tsx`)** treats video preload errors non-fatally with a console warning instead of blocking on `alert()`.
