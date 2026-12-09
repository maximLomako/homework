// Формат команд в чате: слова после команды → данные для use case.
// Бизнес-правила (сумма больше нуля, код валюты, город указан) проверяет application.

// "/convert 12,5 EUR RUB GBP" → { amount: 12.5, from: "EUR", to: ["RUB", "GBP"] }; не разобрали — {}
export const parseConvertArgs = (args) => {
  if (args.length < 3) return {};

  const [amountText, from, ...to] = args;
  if (!/^-?\d+([.,]\d+)?$/.test(amountText)) return {};

  return { amount: Number(amountText.replace(",", ".")), from, to };
};

// "/joke programming" → { category: "programming" }; лишние слова склеиваем, use case отклонит
export const parseJokeArgs = (args) => ({ category: args.join(" ") });

// "/holidays kz" → { countryCode: "kz" }; лишние слова склеиваем, use case отклонит
export const parseHolidaysArgs = (args) => ({ countryCode: args.join(" ") });

// "/weather New York" → { city: "New York" }
export const parseWeatherArgs = (args) => ({ city: args.join(" ") });
