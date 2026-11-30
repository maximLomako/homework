import { serve } from "@hono/node-server";
import { httpApp } from "./presentation/http-app.mjs";
import { telegramApiClient } from "./adapters/telegram-api-client.mjs";

const PORT = Number(process.env.PORT ?? 4000);
// Публичный адрес туннеля, например https://xxx.trycloudflare.com (выводит npm run tunnel)
const PUBLIC_URL = process.env.PUBLIC_URL;

serve({ fetch: httpApp.fetch, port: PORT }, async (info) => {
  console.log(`Server is running on http://localhost:${info.port}`);

  if (!PUBLIC_URL) {
    console.warn("PUBLIC_URL не задан, webhook не зарегистрирован. Запуск: PUBLIC_URL=https://xxx.trycloudflare.com npm start");
    return;
  }

  const webhookUrl = `${PUBLIC_URL.replace(/\/$/, "")}/telegram/webhook`;
  const result = await telegramApiClient.setWebHook(webhookUrl);
  console.log("setWebhook:", result);
});
