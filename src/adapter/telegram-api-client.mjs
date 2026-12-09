import { config } from "../config.mjs";

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${config.telegramToken}`,

  async getUpdates(offset) {
    const response = await fetch(`${this.baseUrl}/getUpdates?offset=${offset}`);
    return response.json();
  },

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
      body: JSON.stringify({ url: webhookUrl, secret_token: config.telegramWebhookSecret }),
    });
    return await response.json()
  }
};
