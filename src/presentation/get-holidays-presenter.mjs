// Тексты ответов на /holidays
const FORMAT_HINT = "Формат: /holidays <код страны>\nНапример: /holidays KZ";

// "2026-12-16" → "16.12.2026"
const formatDate = (isoDate) => isoDate.split("-").reverse().join(".");

export const getHolidaysPresenter = {
  present(result) {
    switch (result.status) {
      case "ok": return result.holidays.length > 0
        ? this.holidays(result.country, result.holidays)
        : this.noHolidays(result.country);
      case "invalid-request": return this.invalidRequest();
      case "country-not-found": return this.countryNotFound(result.countryCode);
      default: return this.holidaysUnavailable();
    }
  },

  holidays(country, holidays) {
    const lines = holidays.map(({ date, localName, name }) => {
      const title = localName === name ? name : `${localName} (${name})`;
      return `${formatDate(date)} - ${title}`;
    });
    return `🎉 Ближайшие праздники: ${country.name}\n\n${lines.join("\n")}`;
  },

  noHolidays(country) {
    return `🎉 Ближайших праздников для страны ${country.name} не нашлось.`;
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`;
  },

  countryNotFound(countryCode) {
    return `❌ Не знаю страну с кодом «${countryCode}».\n${FORMAT_HINT}`;
  },

  holidaysUnavailable() {
    return "⚠️ Сервис праздников сейчас недоступен, попробуй позже.";
  },
};
