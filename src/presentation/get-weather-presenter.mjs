// Тексты ответов на /weather
const FORMAT_HINT = "Формат: /weather <город>\nНапример: /weather Минск";

export const getWeatherPresenter = {
  present(result) {
    switch (result.status) {
      case "ok": return this.weather(result.weather);
      case "city-missing": return this.cityMissing();
      case "city-not-found": return this.cityNotFound(result.city);
      default: return this.weatherUnavailable();
    }
  },

  weather({ city, country, localTime, description, temperature, feelsLike, windKph, humidity }) {
    return [
      `🌤 ${city}, ${country} (${localTime})`,
      `${description}, ${temperature}°C (ощущается как ${feelsLike}°C)`,
      `Ветер ${windKph} км/ч, влажность ${humidity}%`,
    ].join("\n");
  },

  cityMissing() {
    return `🤔 Не указан город.\n${FORMAT_HINT}`;
  },

  cityNotFound(city) {
    return `❌ Не нашёл город «${city}».\n${FORMAT_HINT}`;
  },

  weatherUnavailable() {
    return "⚠️ Сервис погоды сейчас недоступен, попробуй позже.";
  },
};
