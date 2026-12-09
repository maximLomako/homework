import { config } from "../config.mjs";

const REQUEST_TIMEOUT_MS = 5000;
const CITY_NOT_FOUND_CODE = 1006;

export const weatherApiClient = {
  baseUrl: "https://api.weatherapi.com",

  // Возвращает { status: "ok", weather }, { status: "city-not-found" } или { status: "unavailable" }
  async getCurrentWeather(city) {
    // Запросы вида auto:ip и id:123 — не города: auto:ip показал бы, где находится сервер бота
    if (city.includes(":")) {
      return { status: "city-not-found" };
    }

    try {
      const params = new URLSearchParams({ key: config.weatherApiKey, q: city, lang: "ru" });
      const response = await fetch(`${this.baseUrl}/v1/current.json?${params}`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const data = await response.json();

      if (response.status === 400 && data.error?.code === CITY_NOT_FOUND_CODE) {
        return { status: "city-not-found" };
      }

      if (!response.ok) {
        console.error("Ошибка сервиса погоды, HTTP-статус:", response.status);
        return { status: "unavailable" };
      }

      const { location, current } = data;
      return {
        status: "ok",
        weather: {
          city: location.name,
          country: location.country,
          localTime: location.localtime,
          description: current.condition.text,
          temperature: current.temp_c,
          feelsLike: current.feelslike_c,
          windKph: current.wind_kph,
          humidity: current.humidity,
        },
      };
    } catch (error) {
      // Текст ошибки не логируем: в нём может оказаться адрес запроса с ключом
      console.error("Сервис погоды недоступен:", error.name);
      return { status: "unavailable" };
    }
  },
};
