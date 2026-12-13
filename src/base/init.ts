// Oracle Deck Mini App — Initialization

import { Telegraf } from "telegraf";
import { createClient } from "redis";
import initWeb from "./init/initWeb";
import connectMongodb from "./init/mongoConnect";
import { config } from "./config";

export default async function init() {
  console.log(`\n\n  Oracle Deck Mini App\n\n  Developed by Yaroslav Volkivskyi\n\n`);
  console.log("Creating redis client...");
  const redis = createClient({ url: config.redisUrl });
  redis.on("error", (err) => console.log("Redis Client Error", err));
  console.log("Done");

  console.log("Connecting to redis server...");
  await redis.connect();
  console.log("Done");

  if (!config.botToken) {
    console.warn("[bot] BOT_TOKEN is not set in environment.");
  }
  console.log("Creating telegraf bot instance...");
  const bot = new Telegraf(config.botToken);
  console.log("Done");

  const mongo = await connectMongodb();
  const webApp = await initWeb(config.useHttps);

  bot.use(async (ctx, next) => {
    const originalReply = ctx.reply;

    ctx.reply = async (text: string, extra?: any) => {
      const finalExtra = { ...extra, parse_mode: "HTML" };
      if ((extra || !extra) && !extra?.reply_markup) {
        finalExtra.reply_markup = { remove_keyboard: true };
      }
      return originalReply.call(ctx, text, finalExtra);
    };

    await next();
  });

  // Wrap Redis hash operations per Telegram user ID
  const wRedis = {
    getAll: (id: number) => async () => redis.hGetAll(`${id}`),
    getAllKeys: async () => redis.keys("*"),
    get: (id: number) => async (property: string) =>
      await redis.hGet(`${id}`, property),
    set:
      (id: number) => (property: string) => async (newValue: string) =>
        await redis.hSet(`${id}`, property, newValue),
  };

  return [bot, wRedis, mongo, webApp] as const;
}
