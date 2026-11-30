import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { nagerDateApiClient } from "../adapters/nager-date-api-client.mjs";

const MAX_HOLIDAYS = 5;
const USAGE = "Укажите двухбуквенный код страны, например: /holidays KZ, /holidays BY, /holidays DE";

export const getHolidaysUseCase = {
  async execute({ chatId, args }) {
    const reply = await this.buildReply(args.trim());
    await telegramApiClient.sendMessage(chatId, reply);
  },

  async buildReply(countryCodeText) {
    if (!/^[a-zA-Z]{2}$/.test(countryCodeText)) {
      return USAGE;
    }
    const countryCode = countryCodeText.toUpperCase();

    const countryResult = await nagerDateApiClient.getCountry(countryCode);
    if (!countryResult.ok && countryResult.reason === "not-found") {
      return `Не знаю страну с кодом ${countryCode}. ${USAGE}`;
    }
    if (!countryResult.ok) {
      return "Сервис праздников сейчас недоступен. Попробуйте чуть позже.";
    }

    const holidaysResult = await nagerDateApiClient.getNextPublicHolidays(countryCode);
    if (!holidaysResult.ok) {
      return "Сервис праздников сейчас недоступен. Попробуйте чуть позже.";
    }

    const { country } = countryResult;
    const holidays = holidaysResult.holidays.slice(0, MAX_HOLIDAYS);
    if (holidays.length === 0) {
      return `Для страны ${country.name} ближайших праздников не нашлось.`;
    }

    const lines = holidays.map((holiday) => {
      const [year, month, day] = holiday.date.split("-");
      const title = holiday.localName === holiday.name ? holiday.name : `${holiday.localName} (${holiday.name})`;
      return `${day}.${month}.${year} — ${title}`;
    });

    return [`🎉 Ближайшие праздники: ${country.name}`, "", ...lines].join("\n");
  },
};
