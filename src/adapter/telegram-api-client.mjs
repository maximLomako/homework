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

  // Telegram сам скачивает картинку по адресу (до 5 МБ). Возвращает true, если фото отправлено.
  // Сбой сети или ответ не в JSON не бросает ошибку: роутер ответит пользователю текстом. В лог только error.name: в тексте ошибки может быть адрес с токеном
  async sendPhoto(chatId, photoUrl) {
    try {
      const response = await fetch(`${this.baseUrl}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, photo: photoUrl }),
      });
      const data = await response.json();

      if (!data.ok) {
        console.error("Ошибка отправки фото:", data.description);
      }
      return data.ok === true;
    } catch (error) {
      console.error("Ошибка отправки фото:", error.name);
      return false;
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
