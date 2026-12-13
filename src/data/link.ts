import { config } from "../base/config";

/**
 * Returns the public base URL for Telegram Mini App links.
 */
export default function Link(local?: boolean): string {
  if (local) {
    return `${config.useHttps ? "https" : "http"}://127.0.0.1:${config.port}`;
  }
  return config.webAppUrl;
}
