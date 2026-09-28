import bcrypt from "bcryptjs";
import { Router } from "express";
import { loginSchema, registerSchema } from "@weather/shared";
import { AppError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { COOKIE_NAME, cookieOptions, signToken } from "../../lib/token.js";
import { requireAuth } from "../../middlewares/auth.js";

export const authRouter = Router();

const BCRYPT_ROUNDS = 12;
// Hash falso usado quando o e-mail não existe: o tempo de resposta fica igual
// ao de um login com e-mail válido, dificultando descobrir quais e-mails têm conta.
const DUMMY_HASH = bcrypt.hashSync("senha-falsa-para-tempo-constante", BCRYPT_ROUNDS);

authRouter.post("/register", async (req, res, next) => {
  try {
    const { email, password } = registerSchema.parse(req.body);

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) throw new AppError(409, "E-mail já cadastrado", "EMAIL_TAKEN");

    const user = await prisma.user.create({
      data: { email, password: await bcrypt.hash(password, BCRYPT_ROUNDS) },
    });

    res.cookie(COOKIE_NAME, signToken(user.id), cookieOptions);
    res.status(201).json({ id: user.id, email: user.email });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    const ok = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user || !ok) throw new AppError(401, "E-mail ou senha incorretos", "INVALID_CREDENTIALS");

    res.cookie(COOKIE_NAME, signToken(user.id), cookieOptions);
    res.json({ id: user.id, email: user.email });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/logout", (_req, res) => {
  // para limpar, path/sameSite/secure precisam ser iguais aos do cookie original
  const { maxAge: _maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie(COOKIE_NAME, clearOptions);
  res.status(204).end();
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, email: true },
    });
    if (!user) throw new AppError(401, "Não autenticado", "UNAUTHENTICATED");
    res.json(user);
  } catch (err) {
    next(err);
  }
});
