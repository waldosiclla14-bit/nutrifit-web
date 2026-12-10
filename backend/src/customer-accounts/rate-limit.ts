type Entry = { count: number; resetAt: number };

/**
 * Límite de intentos por clave y ventana. Sigue el patrón ya usado por
 * /auth/login (Map en memoria); no guarda correos ni tokens en logs.
 */
export class AttemptLimiter {
  private readonly entries = new Map<string, Entry>();

  constructor(
    private readonly maxAttempts: number,
    private readonly windowMs: number,
  ) {}

  check(key: string): void {
    const now = Date.now();
    const entry = this.entries.get(key);
    if (!entry || entry.resetAt <= now) {
      this.entries.set(key, { count: 1, resetAt: now + this.windowMs });
      return;
    }
    entry.count += 1;
    if (entry.count > this.maxAttempts) {
      this.entries.set(key, { count: entry.count, resetAt: entry.resetAt });
      throw new Error('TOO_MANY_ATTEMPTS');
    }
  }

  clear(key: string): void {
    this.entries.delete(key);
  }

  prune(): void {
    const now = Date.now();
    for (const [key, entry] of this.entries) {
      if (entry.resetAt <= now) this.entries.delete(key);
    }
    // Tope duro para evitar crecimiento ilimitado en procesos muy visitados.
    if (this.entries.size > 5000) {
      const keys = [...this.entries.keys()];
      for (const key of keys.slice(0, 2500)) this.entries.delete(key);
    }
  }
}

const WINDOW_MS = 10 * 60 * 1000;
export const registerLimiter = new AttemptLimiter(5, WINDOW_MS);
export const loginLimiter = new AttemptLimiter(5, WINDOW_MS);
export const recoveryLimiter = new AttemptLimiter(3, WINDOW_MS);
export const tokenLimiter = new AttemptLimiter(10, WINDOW_MS);
export const codeLimiter = new AttemptLimiter(10, WINDOW_MS);

setInterval(() => {
  registerLimiter.prune();
  loginLimiter.prune();
  recoveryLimiter.prune();
  tokenLimiter.prune();
  codeLimiter.prune();
}, WINDOW_MS).unref?.();
