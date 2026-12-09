import { frankfurterApiClient } from "../adapter/frankfurter-api-client.mjs";

const MAX_TARGET_CURRENCIES = 5;

const isCurrencyCode = (code) => typeof code === "string" && /^[a-z]{3,5}$/i.test(code);

const isValidRequest = ({ amount, from, to }) =>
  Number.isFinite(amount) &&
  amount > 0 &&
  isCurrencyCode(from) &&
  Array.isArray(to) &&
  to.length > 0 &&
  to.every(isCurrencyCode);

// Вход: { amount, from, to: ["EUR", "RUB"] }
// Результат: { status: "ok", amount, from, conversions: [{ to, rate, date, converted }] }
// или { status: "invalid-request" | "too-many-currencies" (+ max) | "unknown-currency" (+ currencies) | "unavailable" }
export const convertCurrencyUseCase = {
  async execute({ amount, from, to }) {
    if (!isValidRequest({ amount, from, to })) return { status: "invalid-request" };

    const fromCode = from.toUpperCase();
    // Повторы убираем, порядок оставляем как у пользователя
    const toCodes = [...new Set(to.map((code) => code.toUpperCase()))];
    if (toCodes.length > MAX_TARGET_CURRENCIES) {
      return { status: "too-many-currencies", max: MAX_TARGET_CURRENCIES };
    }

    const result = await frankfurterApiClient.getRates(fromCode, toCodes);
    if (result.status !== "ok") return result;

    return {
      status: "ok",
      amount,
      from: fromCode,
      conversions: result.rates.map(({ quote, rate, date }) => ({ to: quote, rate, date, converted: amount * rate })),
    };
  },
};
