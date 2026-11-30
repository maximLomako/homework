import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const startUseCase = {
  async execute({ chatId }) {
    const reply = [
      "Привет! Я умею:",
      "",
      "/weather <город> — погода сейчас, например /weather Минск",
      "/convert <сумма> <валюта> — перевод в доллары США, например /convert 100 EUR",
      "/holidays <код страны> — ближайшие праздники, например /holidays KZ",
    ].join("\n");

    await telegramApiClient.sendMessage(chatId, reply);
  },
};
