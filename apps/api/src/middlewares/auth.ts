import type { RequestHandler } from "express";
import { AppError } from "../lib/errors.js";
import { COOKIE_NAME, verifyToken } from "../lib/token.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/** Preenche req.userId se houver um cookie válido, mas nunca bloqueia. */
export const optionalAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (typeof token === "string") {
    const userId = verifyToken(token);
    if (userId) req.userId = userId;
  }
  next();
};

/** Exige login: responde 401 se não houver cookie válido. */
export const requireAuth: RequestHandler = (req, res, next) => {
  optionalAuth(req, res, (err?: unknown) => {
    if (err) return next(err);
    if (!req.userId) return next(new AppError(401, "Não autenticado", "UNAUTHENTICATED"));
    next();
  });
};
