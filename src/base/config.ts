import path from "path";
import dotenv from "dotenv";

dotenv.config();

/**
 * Parses an environment variable as a boolean flag.
 */
function envBool(value: string | undefined, defaultValue = false): boolean {
  if (!value) {
    return defaultValue;
  }
  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

const port = Number.parseInt(process.env.PORT ?? "3101", 10) || 3101;
const useHttps = envBool(process.env.USE_HTTPS) || envBool(process.env.LAN);

/**
 * Centralized runtime configuration loaded from environment variables.
 */
export const config = {
  botToken: process.env.BOT_TOKEN ?? process.env.TOKEN ?? "",
  openaiApiKey: process.env.OPENAI_API_KEY ?? process.env.GPTKEY ?? "",
  openaiModel: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
  mongodbUri: process.env.MONGODB_URI ?? "mongodb://localhost:27017/?family=4",
  mongodbDbName: process.env.MONGODB_DB_NAME ?? "oracle_deck",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  port,
  useHttps,
  webAppUrl:
    process.env.WEB_APP_URL ??
    `${useHttps ? "https" : "http"}://127.0.0.1:${port}`,
  sslKeyPath: path.resolve(
    process.cwd(),
    process.env.SSL_KEY_PATH ?? "./certs/private.key"
  ),
  sslCertPath: path.resolve(
    process.cwd(),
    process.env.SSL_CERT_PATH ?? "./certs/certificate.crt"
  ),
  mediaDir: path.resolve(process.cwd(), process.env.MEDIA_DIR ?? "./media"),
};
