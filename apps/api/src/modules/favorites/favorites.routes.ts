import { Router } from "express";
import { favoriteInputSchema } from "@weather/shared";
import { AppError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireAuth } from "../../middlewares/auth.js";

export const favoritesRouter = Router();

favoritesRouter.use(requireAuth);

const publicFields = {
  id: true,
  name: true,
  country: true,
  admin1: true,
  latitude: true,
  longitude: true,
} as const;

favoritesRouter.get("/", async (req, res, next) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
      select: publicFields,
    });
    res.json(favorites);
  } catch (err) {
    next(err);
  }
});

favoritesRouter.post("/", async (req, res, next) => {
  try {
    const data = favoriteInputSchema.parse(req.body);
    // favorito repetido cai no handler global (P2002 -> 409)
    const favorite = await prisma.favorite.create({
      data: { ...data, userId: req.userId as string },
      select: publicFields,
    });
    res.status(201).json(favorite);
  } catch (err) {
    next(err);
  }
});

favoritesRouter.delete("/:id", async (req, res, next) => {
  try {
    // filtrar por userId impede apagar favorito de outra pessoa
    const result = await prisma.favorite.deleteMany({
      where: { id: req.params.id, userId: req.userId },
    });
    if (result.count === 0) throw new AppError(404, "Favorito não encontrado", "NOT_FOUND");
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
