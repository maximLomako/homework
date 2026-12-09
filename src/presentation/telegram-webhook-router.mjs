import { Hono } from "hono";
import { config } from "../config.mjs";
import { telegramCommandRouter } from "./telegram-command-router.mjs";

// Подключён в httpApp под /telegram, поэтому полный путь — POST /telegram/webhook
export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  // Секрет не задан (нет .env) — отклоняем всё, иначе пустой заголовок совпал бы с пустым секретом
  if (!config.telegramWebhookSecret || c.req.header("X-Telegram-Bot-Api-Secret-Token") !== config.telegramWebhookSecret) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  // Что бы ни случилось, отвечаем 200, иначе Telegram пришлёт то же сообщение повторно
  try {
    const update = await c.req.json();
    console.log("webhook");

    const message = update?.message;
    if (message) {
      // У стикеров и фото нет text
      const text = message.text ?? "";
      console.log(`[${message.chat.id}] ${text}`);
      await telegramCommandRouter.handle({
        chatId: message.chat.id,
        firstName: message.from?.first_name,
        text,
      });
    }
  } catch (error) {
    console.error("Ошибка обработки update:", error);
  }

  return c.json({});
});
