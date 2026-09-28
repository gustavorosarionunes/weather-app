import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { requireAuth } from "../../middlewares/auth.js";

export const historyRouter = Router();

historyRouter.get("/", requireAuth, async (req, res, next) => {
  try {
    const entries = await prisma.searchHistory.findMany({
      where: { userId: req.userId },
      orderBy: { searchedAt: "desc" },
      take: 10,
      select: { id: true, query: true, searchedAt: true },
    });
    res.json(entries);
  } catch (err) {
    next(err);
  }
});
