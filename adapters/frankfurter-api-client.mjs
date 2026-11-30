import { jsonHttpClient } from "./json-http-client.mjs";

export const frankfurterApiClient = {
  baseUrl: "https://api.frankfurter.dev/v1",

  async getRate(fromCurrency, toCurrency) {
    const query = new URLSearchParams({ base: fromCurrency, symbols: toCurrency });
    const response = await jsonHttpClient.get(`${this.baseUrl}/latest?${query}`);

    const rate = response.data?.rates?.[toCurrency];
    if (response.ok && typeof rate === "number") {
      return { ok: true, rate, date: response.data.date };
    }

    // На неизвестную валюту Frankfurter отвечает 404 {"message":"not found"}
    if (response.status === 404) {
      return { ok: false, reason: "not-found" };
    }

    console.error("Frankfurter вернул ошибку:", response.status, response.data);
    return { ok: false, reason: "unavailable" };
  },
};
