// Формат команд в чате: слова после команды → данные для use case.
// Бизнес-правила (сумма больше нуля, код валюты, город указан) проверяет application.
export const commandArgsParser = {
  // "/convert 12,5 EUR RUB GBP" → { amount: 12.5, from: "EUR", to: ["RUB", "GBP"] }; не разобрали — {}
  convert(args) {
    if (args.length < 3) return {};

    const [amountText, from, ...to] = args;
    if (!/^-?\d+([.,]\d+)?$/.test(amountText)) return {};

    return { amount: Number(amountText.replace(",", ".")), from, to };
  },

  // "/weather New York" → { city: "New York" }
  weather(args) {
    return { city: args.join(" ") };
  },

  // "/joke programming" → { category: "programming" }; лишние слова склеиваем, use case отклонит
  joke(args) {
    return { category: args.join(" ") };
  },

  // "/holidays kz" → { countryCode: "kz" }; лишние слова склеиваем, use case отклонит
  holidays(args) {
    return { countryCode: args.join(" ") };
  },
};
