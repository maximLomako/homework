import { nagerDateApiClient } from "../adapter/nager-date-api-client.mjs";

const MAX_HOLIDAYS = 5;
// Код страны — ровно две латинские буквы (ISO 3166-1 alpha-2)
const COUNTRY_CODE_PATTERN = /^[a-z]{2}$/i;

// Результат: { status: "ok", country, holidays } или { status: "invalid-request" | "country-not-found" (+ countryCode) | "unavailable" }
export const getHolidaysUseCase = {
  async execute({ countryCode = "" }) {
    const trimmedCode = countryCode.trim();
    if (!COUNTRY_CODE_PATTERN.test(trimmedCode)) return { status: "invalid-request" };
    const code = trimmedCode.toUpperCase();

    // Праздники на неизвестный код сервис отдаёт ошибкой 500, поэтому сначала проверяем страну
    const countryResult = await nagerDateApiClient.getCountry(code);
    if (countryResult.status === "not-found") return { status: "country-not-found", countryCode: code };
    if (countryResult.status !== "ok") return { status: "unavailable" };

    const holidaysResult = await nagerDateApiClient.getNextPublicHolidays(code);
    if (holidaysResult.status !== "ok") return { status: "unavailable" };

    return { status: "ok", country: countryResult.country, holidays: holidaysResult.holidays.slice(0, MAX_HOLIDAYS) };
  },
};
