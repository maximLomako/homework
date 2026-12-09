import { config } from "../config.mjs";

const REQUEST_TIMEOUT_MS = 5000;

// Запрос к Nager.Date: { response } или { failure } (сеть, таймаут). Текст ошибки не логируем: в нём может оказаться адрес запроса
const request = async (path) => {
  try {
    return { response: await fetch(`${config.holidaysApiUrl}${path}`, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }) };
  } catch (error) {
    console.error("Сервис праздников недоступен:", error.name);
    return { failure: true };
  }
};

export const nagerDateApiClient = {
  // Возвращает { status: "ok", country: { code, name } }, { status: "not-found" } или { status: "unavailable" }
  async getCountry(code) {
    const { response, failure } = await request(`/CountryInfo/${encodeURIComponent(code)}`);
    if (failure) return { status: "unavailable" };

    // Неизвестный код сервис отвечает 404 с JSON-телом (problem details). 404 без JSON (например, HTML при неверном адресе в настройках) — это сбой, а не неизвестная страна
    if (response.status === 404 && response.headers.get("content-type")?.includes("json")) return { status: "not-found" };
    if (!response.ok) {
      console.error("Ошибка сервиса праздников, HTTP-статус:", response.status);
      return { status: "unavailable" };
    }

    try {
      const data = await response.json();
      if (typeof data?.countryCode === "string" && typeof data.commonName === "string") {
        return { status: "ok", country: { code: data.countryCode, name: data.commonName } };
      }
      console.error("Сервис праздников ответил в неожиданном формате");
    } catch (error) {
      console.error("Сервис праздников недоступен:", error.name);
    }
    return { status: "unavailable" };
  },

  // Возвращает { status: "ok", holidays: [{ date, localName, name }] } или { status: "unavailable" }
  async getNextPublicHolidays(code) {
    const { response, failure } = await request(`/NextPublicHolidays/${encodeURIComponent(code)}`);
    if (failure) return { status: "unavailable" };

    // Для реальных стран без данных (например, IN, TH) сервис отвечает 204 с пустым телом: это пустой список, а не сбой
    if (response.status === 204) return { status: "ok", holidays: [] };
    if (!response.ok) {
      console.error("Ошибка сервиса праздников, HTTP-статус:", response.status);
      return { status: "unavailable" };
    }

    try {
      const data = await response.json();
      const isValid = Array.isArray(data) && data.every((item) =>
        typeof item?.date === "string" && typeof item.localName === "string" && typeof item.name === "string");
      if (isValid) {
        return { status: "ok", holidays: data.map(({ date, localName, name }) => ({ date, localName, name })) };
      }
      console.error("Сервис праздников ответил в неожиданном формате");
    } catch (error) {
      console.error("Сервис праздников недоступен:", error.name);
    }
    return { status: "unavailable" };
  },
};
