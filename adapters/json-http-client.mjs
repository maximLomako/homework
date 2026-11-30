const REQUEST_TIMEOUT_MS = 10_000;

// Общий GET-запрос к внешним JSON API. Никогда не бросает исключение:
// сетевые ошибки и таймауты возвращаются как { ok: false, status: 0 }.
export const jsonHttpClient = {
  async get(url) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
      const data = await response.json().catch(() => null);
      return { ok: response.ok, status: response.status, data };
    } catch (error) {
      console.error(`Запрос к ${new URL(url).host} не выполнен:`, error.message);
      return { ok: false, status: 0, data: null };
    }
  },
};
