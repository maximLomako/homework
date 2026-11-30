import { WEATHER_API_KEY } from "../token.mjs";
import { jsonHttpClient } from "./json-http-client.mjs";

// Код ошибки WeatherAPI "No matching location found."
const LOCATION_NOT_FOUND_CODE = 1006;

export const weatherApiClient = {
  baseUrl: "https://api.weatherapi.com/v1",

  async getCurrentWeather(city) {
    const query = new URLSearchParams({ key: WEATHER_API_KEY, q: city, lang: "ru" });
    const response = await jsonHttpClient.get(`${this.baseUrl}/current.json?${query}`);

    if (response.ok && response.data?.location && response.data?.current) {
      const { location, current } = response.data;
      return {
        ok: true,
        weather: {
          city: location.name,
          country: location.country,
          localTime: location.localtime,
          temperatureC: current.temp_c,
          feelsLikeC: current.feelslike_c,
          condition: current.condition?.text,
          windKph: current.wind_kph,
          humidity: current.humidity,
        },
      };
    }

    if (response.data?.error?.code === LOCATION_NOT_FOUND_CODE) {
      return { ok: false, reason: "not-found" };
    }

    console.error("WeatherAPI вернул ошибку:", response.status, response.data);
    return { ok: false, reason: "unavailable" };
  },
};
