import { telegramApiClient } from "../adapter/telegram-api-client.mjs";
import { convertCurrencyUseCase } from "../application/convert-currency-use-case.mjs";
import { getJokeUseCase } from "../application/get-joke-use-case.mjs";
import { getWeatherUseCase } from "../application/get-weather-use-case.mjs";
import { startGreetingUseCase } from "../application/start-greeting-use-case.mjs";
import { unrecognizedMessageUseCase } from "../application/unrecognized-message-use-case.mjs";
import { parseConvertArgs, parseJokeArgs, parseWeatherArgs } from "./command-args-parser.mjs";
import { convertCurrencyPresenter } from "./convert-currency-presenter.mjs";
import { getJokePresenter } from "./get-joke-presenter.mjs";
import { getWeatherPresenter } from "./get-weather-presenter.mjs";
import { startGreetingPresenter } from "./start-greeting-presenter.mjs";
import { unrecognizedMessagePresenter } from "./unrecognized-message-presenter.mjs";

// Новая команда = новая строка здесь + новый use case и presenter.
// Каждый маршрут возвращает готовый текст ответа.
const routes = new Map([
  ["/start", async ({ firstName }) =>
    startGreetingPresenter.greeting(await startGreetingUseCase.execute({ firstName }))],
  ["/convert", async ({ args }) =>
    convertCurrencyPresenter.present(await convertCurrencyUseCase.execute(parseConvertArgs(args)))],
  ["/weather", async ({ args }) =>
    getWeatherPresenter.present(await getWeatherUseCase.execute(parseWeatherArgs(args)))],
  ["/joke", async ({ args }) =>
    getJokePresenter.present(await getJokeUseCase.execute(parseJokeArgs(args)))],
]);

const replyToUnrecognized = async () => {
  await unrecognizedMessageUseCase.execute();
  return unrecognizedMessagePresenter.commandList();
};

export const telegramCommandRouter = {
  async handle({ chatId, firstName, text }) {
    const [firstWord, ...args] = text.trim().split(/\s+/);
    // В группах Telegram дописывает имя бота: /convert@MyBot
    const command = firstWord.split("@")[0].toLowerCase();
    const buildReply = routes.get(command) ?? replyToUnrecognized;

    await telegramApiClient.sendMessage(chatId, await buildReply({ firstName, args }));
  },
};
