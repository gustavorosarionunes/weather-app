interface Entry<T> {
  value: T;
  expiresAt: number;
}

/** Cache em memória com TTL. Simples de trocar por Redis depois. */
export class TTLCache<T> {
  private store = new Map<string, Entry<T>>();

  constructor(private ttlMs: number, private maxSize = 500) {}

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    if (this.store.size >= this.maxSize) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) this.store.delete(oldest);
    }
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }
}
