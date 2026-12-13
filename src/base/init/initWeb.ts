import express, { Express } from "express";
import fs from "fs";
import https from "https";
import { config } from "../config";
import { mountMediaMiddleware } from "../media";

/**
 * Bootstraps the Express Mini App server with static assets, placeholder
 * fallbacks for externalized media, and optional HTTPS termination.
 */
export default async function initWeb(useHttps = config.useHttps): Promise<Express> {
  const app = express();
  const port = config.port;

  app.use(express.json());
  mountMediaMiddleware(app);

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", service: "oracle-deck-miniapp" });
  });

  if (
    useHttps &&
    fs.existsSync(config.sslKeyPath) &&
    fs.existsSync(config.sslCertPath)
  ) {
    const credentials = {
      key: fs.readFileSync(config.sslKeyPath, "utf8"),
      cert: fs.readFileSync(config.sslCertPath, "utf8"),
    };

    https.createServer(credentials, app).listen(port, () => {
      console.log(
        `Oracle Deck Web App started with HTTPS on port ${port}\n\nBOT READY TO WORK!\n`
      );
    });
  } else {
    if (useHttps) {
      console.warn(
        `[web] USE_HTTPS=true, but SSL files were not found (${config.sslKeyPath}, ${config.sslCertPath}). Falling back to HTTP.`
      );
    }
    app.listen(port, () => {
      console.log(
        `Oracle Deck Web App started on HTTP port ${port}\n\nBOT READY TO WORK!\n`
      );
    });
  }

  return app;
}
