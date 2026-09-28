import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { env } from "./lib/env.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { favoritesRouter } from "./modules/favorites/favorites.routes.js";
import { historyRouter } from "./modules/history/history.routes.js";
import { weatherRouter } from "./modules/weather/weather.routes.js";

export function createApp() {
  const app = express();

  // atrás de proxy (Render, Railway) o IP real vem no cabeçalho
  if (env.NODE_ENV === "production") app.set("trust proxy", 1);

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false }));

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  // limite mais apertado no login/cadastro (força bruta)
  app.use(
    "/auth",
    rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false }),
    authRouter,
  );
  app.use("/weather", weatherRouter);
  app.use("/favorites", favoritesRouter);
  app.use("/history", historyRouter);

  app.use((_req, res) =>
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Rota não encontrada" } }),
  );
  app.use(errorHandler);

  return app;
}
