import { startUseCase } from "../application/start-use-case.mjs";
import { getWeatherUseCase } from "../application/get-weather-use-case.mjs";
import { convertToUsdUseCase } from "../application/convert-to-usd-use-case.mjs";
import { getHolidaysUseCase } from "../application/get-holidays-use-case.mjs";
import { unknownInputUseCase } from "../application/unknown-input-use-case.mjs";
import { unexpectedErrorUseCase } from "../application/unexpected-error-use-case.mjs";

// Разбирает текст сообщения на команду и аргументы и вызывает нужный use case.
export const telegramCommandRouter = {
  useCases: {
    "/start": startUseCase,
    "/weather": getWeatherUseCase,
    "/convert": convertToUsdUseCase,
    "/holidays": getHolidaysUseCase,
  },

  async handle(message) {
    const chatId = message.chat.id;
    const { command, args } = this.parse(message.text ?? "");
    const useCase = this.useCases[command] ?? unknownInputUseCase;

    try {
      await useCase.execute({ chatId, args });
    } catch (error) {
      console.error(`Ошибка при обработке ${command || "сообщения"}:`, error);
      await this.reportError(chatId);
    }
  },

  // "/weather@my_bot Нижний Новгород" -> { command: "/weather", args: "Нижний Новгород" }
  parse(text) {
    const trimmed = text.trim();
    if (!trimmed.startsWith("/")) {
      return { command: "", args: trimmed };
    }

    const [firstWord] = trimmed.split(/\s/, 1);
    const command = firstWord.split("@")[0].toLowerCase();
    const args = trimmed.slice(firstWord.length).trim();
    return { command, args };
  },

  async reportError(chatId) {
    try {
      await unexpectedErrorUseCase.execute({ chatId });
    } catch (error) {
      console.error("Не удалось сообщить пользователю об ошибке:", error);
    }
  },
};
