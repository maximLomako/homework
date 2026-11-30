import { Hono } from "hono";
import { TELEGRAM_WEBHOOK_SECRET } from "../token.mjs";
import { telegramCommandRouter } from "./telegram-command-router.mjs";

// Подключён в httpApp под /telegram, поэтому полный путь — POST /telegram/webhook
export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== TELEGRAM_WEBHOOK_SECRET) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const update = await c.req.json().catch(() => null);
  if (!update) {
    return c.json({ error: "Bad Request" }, 400);
  }

  const message = update.message;
  if (message) {
    console.log(`[${message.chat.id}] ${message.text ?? "<не текст>"}`);
    await telegramCommandRouter.handle(message);
  }

  // Всегда отвечаем 200, иначе Telegram будет повторно присылать тот же update
  return c.json({});
});
