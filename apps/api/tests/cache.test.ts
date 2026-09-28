import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TTLCache } from "../src/lib/cache.js";

describe("TTLCache", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("retorna o valor antes de expirar", () => {
    const cache = new TTLCache<number>(1000);
    cache.set("a", 1);
    expect(cache.get("a")).toBe(1);
  });

  it("expira depois do TTL", () => {
    const cache = new TTLCache<number>(1000);
    cache.set("a", 1);
    vi.advanceTimersByTime(1001);
    expect(cache.get("a")).toBeUndefined();
  });
});
