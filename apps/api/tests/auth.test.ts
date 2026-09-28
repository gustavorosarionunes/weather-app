import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const app = createApp();

describe("validação e proteção de rotas (sem banco)", () => {
  it("register com e-mail inválido retorna 400", async () => {
    const res = await request(app).post("/auth/register").send({ email: "abc", password: "12345678" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("register com senha curta retorna 400", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "a@b.com", password: "123" });
    expect(res.status).toBe(400);
  });

  it("/auth/me sem cookie retorna 401", async () => {
    const res = await request(app).get("/auth/me");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("/favorites sem cookie retorna 401", async () => {
    const res = await request(app).get("/favorites");
    expect(res.status).toBe(401);
  });

  it("POST /favorites sem cookie retorna 401", async () => {
    const res = await request(app).post("/favorites").send({});
    expect(res.status).toBe(401);
  });

  it("/history com cookie inválido retorna 401", async () => {
    const res = await request(app).get("/history").set("Cookie", "token=invalido");
    expect(res.status).toBe(401);
  });

  it("GET /weather com latitude fora do intervalo retorna 400", async () => {
    const res = await request(app).get("/weather?city=teste&latitude=999&longitude=1");
    expect(res.status).toBe(400);
  });
});
