import fs from "fs";
import path from "path";
import express, { Express, NextFunction, Request, Response } from "express";
import { Context } from "telegraf";
import { config } from "./config";

const ASSETS_DIR = fs.existsSync(path.resolve(__dirname, "assets"))
  ? path.resolve(__dirname, "assets")
  : path.resolve(process.cwd(), "src/base/assets");

export const PUBLIC_DIR = fs.existsSync(path.resolve(__dirname, "public"))
  ? path.resolve(__dirname, "public")
  : path.resolve(process.cwd(), "src/base/public");

const PLACEHOLDER_VIDEO_PATH = path.resolve(ASSETS_DIR, "placeholder-video.mp4");
const PLACEHOLDER_CARD_PATH = path.resolve(ASSETS_DIR, "placeholder-card.svg");

const VIDEO_EXTS = new Set([".mp4", ".mov", ".webm"]);
const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"]);
const warnedMissingAssets = new Set<string>();

/**
 * Resolves a safe relative path inside `MEDIA_DIR`.
 */
export function resolveMedia(...segments: string[]): string {
  const resolved = path.resolve(config.mediaDir, ...segments);
  const relative = path.relative(config.mediaDir, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Invalid media path outside MEDIA_DIR: ${segments.join("/")}`);
  }
  return resolved;
}

/**
 * Checks whether a media file exists on disk.
 */
export function mediaExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}

/**
 * Logs each missing media asset warning once to keep logs readable.
 */
function warnMissingOnce(assetKey: string, resolvedPath: string): void {
  if (warnedMissingAssets.has(assetKey)) {
    return;
  }
  warnedMissingAssets.add(assetKey);
  console.warn(
    `[media] Missing asset "${assetKey}" (${resolvedPath}). Serving placeholder; mount production assets in MEDIA_DIR (see media/README.md).`
  );
}

/**
 * Sends a Telegram photo from `MEDIA_DIR`, falling back to a text message
 * when binary onboarding assets are not mounted.
 */
export async function replyWithMediaPhoto(
  ctx: Context,
  segments: string[],
  extra?: { caption?: string; reply_markup?: any }
): Promise<unknown> {
  const filePath = resolveMedia(...segments);
  if (!mediaExists(filePath)) {
    warnMissingOnce(segments.join("/"), filePath);
    return ctx.reply(
      extra?.caption ?? "Open the Mini App using the button below.",
      extra?.reply_markup ? { reply_markup: extra.reply_markup } : undefined
    );
  }
  return ctx.replyWithPhoto({ source: filePath }, extra);
}

/**
 * Mounts `MEDIA_DIR` static files, bundled Mini App public files, and
 * lightweight placeholders for unmounted `.mp4` / image assets so both
 * legacy HTML and React Mini Apps load cleanly out of the box.
 */
export function mountMediaMiddleware(app: Express): void {
  if (fs.existsSync(config.mediaDir)) {
    app.use(express.static(config.mediaDir));
    app.use("/media", express.static(config.mediaDir));
  }

  app.use(express.static(PUBLIC_DIR));

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return next();
    }

    const ext = path.extname(req.path).toLowerCase();
    if (!VIDEO_EXTS.has(ext) && !IMAGE_EXTS.has(ext)) {
      return next();
    }

    const cleanRel = req.path.replace(/^\/+/, "").replace(/^media\//, "");
    try {
      const candidate = resolveMedia(cleanRel);
      if (mediaExists(candidate)) {
        return res.sendFile(candidate);
      }
      warnMissingOnce(req.path, candidate);
    } catch {
      return res.status(400).end();
    }

    if (VIDEO_EXTS.has(ext) && mediaExists(PLACEHOLDER_VIDEO_PATH)) {
      res.setHeader("Content-Type", "video/mp4");
      return res.sendFile(PLACEHOLDER_VIDEO_PATH);
    }

    if (IMAGE_EXTS.has(ext) && mediaExists(PLACEHOLDER_CARD_PATH)) {
      res.setHeader("Content-Type", "image/svg+xml");
      return res.sendFile(PLACEHOLDER_CARD_PATH);
    }

    return next();
  });
}
