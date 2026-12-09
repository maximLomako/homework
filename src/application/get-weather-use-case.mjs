import { weatherApiClient } from "../adapter/weather-api-client.mjs";

// Результат: { status: "ok", weather } или { status: "city-missing" | "city-not-found" (+ city) | "unavailable" }
export const getWeatherUseCase = {
  async execute({ city = "" }) {
    const trimmedCity = city.trim();
    if (!trimmedCity) return { status: "city-missing" };

    const result = await weatherApiClient.getCurrentWeather(trimmedCity);
    if (result.status === "city-not-found") return { status: "city-not-found", city: trimmedCity };
    return result;
  },
};
