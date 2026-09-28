import { prisma } from "../../lib/prisma.js";

/** Registra a busca; se a cidade já estava no histórico, ela sobe para o topo. */
export async function recordSearch(userId: string, query: string): Promise<void> {
  await prisma.$transaction([
    prisma.searchHistory.deleteMany({ where: { userId, query } }),
    prisma.searchHistory.create({ data: { userId, query } }),
  ]);
}
