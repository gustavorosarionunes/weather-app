import jwt from "jsonwebtoken";
import { env } from "./env.js";

export const COOKIE_NAME = "token";

const isProd = env.NODE_ENV === "production";

// httpOnly: JavaScript do navegador não consegue ler o token (protege contra XSS).
// Em produção, front e API costumam estar em domínios diferentes, então sameSite "none" + secure.
export const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: (isProd ? "none" : "lax") as "none" | "lax",
  maxAge: env.JWT_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
  path: "/",
};

export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN_DAYS * 24 * 60 * 60,
  });
}

export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    return typeof payload === "object" && typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
