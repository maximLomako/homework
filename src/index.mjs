import { serve } from "@hono/node-server";
import { config } from "./config.mjs";
import { httpApp } from "./presentation/http-app.mjs";
import { telegramApiClient } from "./adapter/telegram-api-client.mjs";

serve({ fetch: httpApp.fetch, port: config.port }, async (info) => {
  console.log(`Server is running on http://localhost:${info.port}`);

  // PUBLIC_URL из .env: адрес туннеля, который печатает pnpm tunnel
  const webhookUrl = new URL("/telegram/webhook", config.publicUrl).href;

  const result = await telegramApiClient.setWebHook(webhookUrl);
  console.log("setWebhook:", result);
});
