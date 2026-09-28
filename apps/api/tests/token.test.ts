import { describe, expect, it } from "vitest";
import { signToken, verifyToken } from "../src/lib/token.js";

describe("token", () => {
  it("assina e verifica o id do usuário", () => {
    expect(verifyToken(signToken("user-123"))).toBe("user-123");
  });

  it("rejeita token inválido", () => {
    expect(verifyToken("lixo.qualquer.coisa")).toBeNull();
  });

  it("rejeita token adulterado", () => {
    const token = signToken("user-123");
    expect(verifyToken(token.slice(0, -2) + "xx")).toBeNull();
  });
});
