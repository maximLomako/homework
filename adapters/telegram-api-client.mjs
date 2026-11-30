import { TELEGRAM_TOKEN, TELEGRAM_WEBHOOK_SECRET } from "../token.mjs";

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

  async sendMessage(chatId, text) {
    const response = await fetch(`${this.baseUrl}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const data = await response.json();

    if (!data.ok) {
      console.error("Ошибка отправки сообщения:", data);
    }
  },

  async setWebHook(webhookUrl) {
    const response = await fetch(`${this.baseUrl}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, secret_token: TELEGRAM_WEBHOOK_SECRET }),
    });
    return await response.json();
  },
};
