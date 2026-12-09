import { telegramApiClient } from "../adapter/telegram-api-client.mjs";
import { convertCurrencyUseCase } from "../application/convert-currency-use-case.mjs";
import { getDogPhotoUseCase } from "../application/get-dog-photo-use-case.mjs";
import { getHolidaysUseCase } from "../application/get-holidays-use-case.mjs";
import { getRandomFactUseCase } from "../application/get-random-fact-use-case.mjs";
import { getJokeUseCase } from "../application/get-joke-use-case.mjs";
import { getWeatherUseCase } from "../application/get-weather-use-case.mjs";
import { startGreetingUseCase } from "../application/start-greeting-use-case.mjs";
import { unrecognizedMessageUseCase } from "../application/unrecognized-message-use-case.mjs";
import { parseConvertArgs, parseHolidaysArgs, parseJokeArgs, parseWeatherArgs } from "./command-args-parser.mjs";
import { convertCurrencyPresenter } from "./convert-currency-presenter.mjs";
import { getDogPhotoPresenter } from "./get-dog-photo-presenter.mjs";
import { getHolidaysPresenter } from "./get-holidays-presenter.mjs";
import { getJokePresenter } from "./get-joke-presenter.mjs";
import { getRandomFactPresenter } from "./get-random-fact-presenter.mjs";
import { getWeatherPresenter } from "./get-weather-presenter.mjs";
import { startGreetingPresenter } from "./start-greeting-presenter.mjs";
import { unrecognizedMessagePresenter } from "./unrecognized-message-presenter.mjs";

// Новая команда = новая строка здесь + новый use case и presenter.
// Каждый маршрут возвращает ответ: { text } или { photoUrl, failureText }.
const routes = new Map([
  ["/start", async ({ firstName }) =>
    ({ text: startGreetingPresenter.greeting(await startGreetingUseCase.execute({ firstName })) })],
  ["/convert", async ({ args }) =>
    ({ text: convertCurrencyPresenter.present(await convertCurrencyUseCase.execute(parseConvertArgs(args))) })],
  ["/weather", async ({ args }) =>
    ({ text: getWeatherPresenter.present(await getWeatherUseCase.execute(parseWeatherArgs(args))) })],
  ["/joke", async ({ args }) =>
    ({ text: getJokePresenter.present(await getJokeUseCase.execute(parseJokeArgs(args))) })],
  ["/holidays", async ({ args }) =>
    ({ text: getHolidaysPresenter.present(await getHolidaysUseCase.execute(parseHolidaysArgs(args))) })],
  ["/fact", async () =>
    ({ text: getRandomFactPresenter.present(await getRandomFactUseCase.execute()) })],
  ["/dog", async () => {
    const result = await getDogPhotoUseCase.execute();
    return result.status === "ok"
      ? { photoUrl: result.photoUrl, failureText: getDogPhotoPresenter.photoNotSent() }
      : { text: getDogPhotoPresenter.unavailable() };
  }],
]);

const replyToUnrecognized = async () => {
  await unrecognizedMessageUseCase.execute();
  return { text: unrecognizedMessagePresenter.commandList() };
};

export const telegramCommandRouter = {
  async handle({ chatId, firstName, text }) {
    const [firstWord, ...args] = text.trim().split(/\s+/);
    // В группах Telegram дописывает имя бота: /convert@MyBot
    const command = firstWord.split("@")[0].toLowerCase();
    const buildReply = routes.get(command) ?? replyToUnrecognized;

    const reply = await buildReply({ firstName, args });
    if (reply.photoUrl) {
      // Фото не ушло (Telegram не смог скачать или принять картинку) — отвечаем текстом
      const isSent = await telegramApiClient.sendPhoto(chatId, reply.photoUrl);
      if (!isSent) await telegramApiClient.sendMessage(chatId, reply.failureText);
      return;
    }
    await telegramApiClient.sendMessage(chatId, reply.text);
  },
};
