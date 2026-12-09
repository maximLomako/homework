// Тексты ответов на /convert
const FORMAT_HINT = "Формат: /convert <сумма> <из валюты> <в валюту> [ещё валюты]\nНапример: /convert 100 USD EUR RUB";

const formatNumber = (value, maximumFractionDigits) =>
  value.toLocaleString("en-US", { maximumFractionDigits });

export const convertCurrencyPresenter = {
  present(result) {
    switch (result.status) {
      case "ok": return this.conversion(result);
      case "invalid-request": return this.invalidRequest();
      case "too-many-currencies": return this.tooManyCurrencies(result.max);
      case "unknown-currency": return this.unknownCurrency(result.currencies);
      default: return this.ratesUnavailable();
    }
  },

  conversion({ amount, from, conversions }) {
    if (conversions.length === 1) {
      const [{ to, rate, date, converted }] = conversions;
      return [
        `💱 ${formatNumber(amount, 20)} ${from} = ${formatNumber(converted, 4)} ${to}`,
        `Курс на ${date}: 1 ${from} = ${formatNumber(rate, 20)} ${to}`,
      ].join("\n");
    }

    // Дата в последней строке — у первой валюты; у валют с другой датой она в скобках
    const commonDate = conversions[0].date;
    const lines = conversions.map(({ to, rate, date, converted }) => {
      const ownDate = date === commonDate ? "" : ` на ${date}`;
      return `${formatNumber(converted, 4)} ${to} (курс ${formatNumber(rate, 20)}${ownDate})`;
    });
    return [`💱 ${formatNumber(amount, 20)} ${from} =`, ...lines, `Курс на ${commonDate}`].join("\n");
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`;
  },

  tooManyCurrencies(max) {
    return `🤔 Можно не больше ${max} валют за раз.\n${FORMAT_HINT}`;
  },

  unknownCurrency(currencies) {
    return `❌ Не знаю такую валюту (${currencies.join(", ")}).\n${FORMAT_HINT}`;
  },

  ratesUnavailable() {
    return "⚠️ Сервис курсов сейчас недоступен, попробуй позже.";
  },
};
