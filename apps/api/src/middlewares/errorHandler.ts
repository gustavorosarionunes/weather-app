import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Parâmetros inválidos",
        details: err.flatten().fieldErrors,
      },
    });
  }
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: { code: err.code, message: err.message } });
  }
  // violação de unicidade (ex.: favorito repetido)
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return res
      .status(409)
      .json({ error: { code: "CONFLICT", message: "Esse registro já existe" } });
  }
  console.error(err);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Erro interno do servidor" } });
};
