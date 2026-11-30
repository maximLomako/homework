import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { weatherApiClient } from "../adapters/weather-api-client.mjs";

const MAX_CITY_LENGTH = 100;

export const getWeatherUseCase = {
  async execute({ chatId, args }) {
    const reply = await this.buildReply(args.trim());
    await telegramApiClient.sendMessage(chatId, reply);
  },

  async buildReply(city) {
    if (!city) {
      return "Укажите город после команды, например: /weather Минск";
    }
    if (city.length > MAX_CITY_LENGTH) {
      return "Слишком длинное название города. Попробуйте покороче, например: /weather Минск";
    }

    const result = await weatherApiClient.getCurrentWeather(city);

    if (!result.ok && result.reason === "not-found") {
      return `Не нашёл город «${city}». Проверьте название или напишите его по-английски, например: /weather Minsk`;
    }
    if (!result.ok) {
      return "Сервис погоды сейчас недоступен. Попробуйте чуть позже.";
    }

    const { weather } = result;
    const windMs = Math.round(weather.windKph / 3.6);

    return [
      `🌤 Погода: ${weather.city}, ${weather.country}`,
      `Местное время: ${weather.localTime}`,
      "",
      `🌡 Температура: ${Math.round(weather.temperatureC)}°C (ощущается как ${Math.round(weather.feelsLikeC)}°C)`,
      `☁️ Небо: ${weather.condition}`,
      `💨 Ветер: ${windMs} м/с`,
      `💧 Влажность: ${weather.humidity}%`,
    ].join("\n");
  },
};
