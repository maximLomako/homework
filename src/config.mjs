// Настройки из переменных окружения: npm start читает их из .env и .env.local
export const config = {
  telegramToken: process.env.TELEGRAM_TOKEN,
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET,
  weatherApiKey: process.env.WEATHER_API_KEY,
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
