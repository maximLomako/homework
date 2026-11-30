import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const unknownInputUseCase = {
  async execute({ chatId }) {
    const reply = "Я понимаю только команды. Отправьте /start, чтобы увидеть, что я умею.";
    await telegramApiClient.sendMessage(chatId, reply);
  },
};
