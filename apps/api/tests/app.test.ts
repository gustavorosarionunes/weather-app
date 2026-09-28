import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const app = createApp();

describe("API", () => {
  it("GET /health", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /weather sem city retorna 400", async () => {
    const res = await request(app).get("/weather");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rota inexistente retorna 404", async () => {
    const res = await request(app).get("/nada");
    expect(res.status).toBe(404);
  });
});
