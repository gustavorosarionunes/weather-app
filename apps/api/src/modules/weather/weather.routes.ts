import { Router } from "express";
import { geocodeQuerySchema, weatherQuerySchema } from "@weather/shared";
import { optionalAuth } from "../../middlewares/auth.js";
import { recordSearch } from "../history/history.service.js";
import { geocode, getWeather } from "./weather.service.js";

export const weatherRouter = Router();

// GET /weather/geocode?q=curitiba
weatherRouter.get("/geocode", async (req, res, next) => {
  try {
    const { q } = geocodeQuerySchema.parse(req.query);
    res.json(await geocode(q));
  } catch (err) {
    next(err);
  }
});

// GET /weather?city=joinville   ou   /weather?city=X&latitude=..&longitude=..
// Público. Se houver usuário logado, a busca entra no histórico dele.
weatherRouter.get("/", optionalAuth, async (req, res, next) => {
  try {
    const query = weatherQuerySchema.parse(req.query);
    const data = await getWeather(query);

    if (req.userId) {
      try {
        await recordSearch(req.userId, data.city.name);
      } catch (err) {
        // falha no histórico não deve derrubar a consulta de clima
        console.error("Falha ao registrar histórico:", err);
      }
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});
