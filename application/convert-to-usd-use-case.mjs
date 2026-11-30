import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { frankfurterApiClient } from "../adapters/frankfurter-api-client.mjs";

const TARGET_CURRENCY = "USD";
const MAX_AMOUNT = 1_000_000_000_000;
const USAGE = "Формат: /convert <сумма> <валюта>, например: /convert 100 EUR";

export const convertToUsdUseCase = {
  async execute({ chatId, args }) {
    const reply = await this.buildReply(args.trim());
    await telegramApiClient.sendMessage(chatId, reply);
  },

  async buildReply(args) {
    const parts = args.split(/\s+/).filter(Boolean);
    if (parts.length !== 2) {
      return USAGE;
    }

    const [amountText, currencyText] = parts;
    const normalizedAmount = amountText.replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(normalizedAmount)) {
      return `Не понял сумму «${amountText}». Нужно положительное число, например 100 или 99.5.\n${USAGE}`;
    }

    const amount = Number(normalizedAmount);
    if (amount <= 0) {
      return "Сумма должна быть больше нуля.";
    }
    if (amount > MAX_AMOUNT) {
      return "Слишком большая сумма. Попробуйте число поменьше.";
    }

    if (!/^[a-zA-Z]{3}$/.test(currencyText)) {
      return `Код валюты состоит из трёх латинских букв, например EUR или GBP.\n${USAGE}`;
    }
    const currency = currencyText.toUpperCase();

    if (currency === TARGET_CURRENCY) {
      return `${this.formatNumber(amount)} USD = ${this.formatNumber(amount)} USD. Это уже доллары 🙂`;
    }

    const result = await frankfurterApiClient.getRate(currency, TARGET_CURRENCY);

    if (!result.ok && result.reason === "not-found") {
      return `Не знаю валюту ${currency}. Поддерживаются валюты из курсов Европейского ЦБ, например EUR, GBP, JPY, CNY, CHF.`;
    }
    if (!result.ok) {
      return "Сервис курсов валют сейчас недоступен. Попробуйте чуть позже.";
    }

    const converted = amount * result.rate;
    return [
      `💱 ${this.formatNumber(amount)} ${currency} = ${this.formatNumber(converted)} USD`,
      `Курс на ${result.date}: 1 ${currency} = ${this.formatNumber(result.rate, 6)} USD`,
    ].join("\n");
  },

  formatNumber(value, maxFractionDigits = value < 1 ? 4 : 2) {
    return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: maxFractionDigits }).format(value);
  },
};
