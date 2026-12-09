// Настройки из переменных окружения: npm start читает их из .env и .env.local
export const config = {
  telegramToken: process.env.TELEGRAM_TOKEN,
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET,
  weatherApiKey: process.env.WEATHER_API_KEY,
  jokeApiUrl: process.env.JOKE_API_URL ?? "https://v2.jokeapi.dev",
  dogApiUrl: process.env.DOG_API_URL ?? "https://dog.ceo/api",
  holidaysApiUrl: process.env.HOLIDAYS_API_URL ?? "https://date.nager.at/api/v3",
  factApiUrl: process.env.FACT_API_URL ?? "https://uselessfacts.jsph.pl/api/v2",
  publicUrl: process.env.PUBLIC_URL,
  port: Number(process.env.PORT ?? 4000),
};

// Без любого из полей бот не работает: проверяем сразу при запуске, а не на первом запросе
const missing = Object.entries(config)
  .filter(([, value]) => !String(value ?? "").trim())
  .map(([key]) => key);

if (missing.length > 0) {
  throw new Error(`Missing required config: ${missing.join(", ")}. Check .env (template: .env.example)`);
}
