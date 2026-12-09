const REQUEST_TIMEOUT_MS = 5000;

const isRateRow = (row) => typeof row?.quote === "string" && typeof row.rate === "number" && typeof row.date === "string";

export const frankfurterApiClient = {
  baseUrl: "https://api.frankfurter.dev",

  // Курсы из одной валюты в несколько одним запросом, в порядке quotes.
  // Возвращает { status: "ok", rates: [{ quote, rate, date }] },
  // { status: "unknown-currency", currencies: [...] } или { status: "unavailable" }
  async getRates(base, quotes) {
    try {
      const params = new URLSearchParams({ base, quotes: quotes.join(",") });
      const response = await fetch(`${this.baseUrl}/v2/rates?${params}`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const data = await response.json();

      if (response.status === 422) {
        // message: "invalid currency: XXX" или "invalid currency: XXX,YYY"
        const listed = /^invalid currency: (.+)$/.exec(data.message)?.[1];
        return { status: "unknown-currency", currencies: listed ? listed.split(",") : [base, ...quotes] };
      }

      if (!response.ok || !Array.isArray(data) || !data.every(isRateRow)) {
        console.error("Ошибка сервиса курсов, HTTP-статус:", response.status);
        return { status: "unavailable" };
      }

      // Код известен, но курса нет (например, DEM): сервис отвечает 200 и просто не включает валюту.
      // Пустой ответ — курса нет у исходной валюты или у всех целевых, какой именно — не узнать.
      if (data.length === 0) return { status: "unknown-currency", currencies: [base, ...quotes] };

      // Строки приходят по алфавиту, а не в порядке запроса
      const rowByQuote = new Map(data.map((row) => [row.quote, row]));
      const missing = quotes.filter((quote) => !rowByQuote.has(quote));
      if (missing.length > 0) return { status: "unknown-currency", currencies: missing };

      return {
        status: "ok",
        rates: quotes.map((quote) => {
          const { rate, date } = rowByQuote.get(quote);
          return { quote, rate, date };
        }),
      };
    } catch (error) {
      console.error("Сервис курсов недоступен:", error.name);
      return { status: "unavailable" };
    }
  },
};
