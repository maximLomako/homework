import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const unexpectedErrorUseCase = {
  async execute({ chatId }) {
    const reply = "Что-то пошло не так. Попробуйте ещё раз чуть позже.";
    await telegramApiClient.sendMessage(chatId, reply);
  },
};
