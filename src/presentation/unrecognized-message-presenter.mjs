// Текст ответа на нераспознанное сообщение
export const unrecognizedMessagePresenter = {
  commandList() {
    return [
      "Рад буду помочь, выбери команду:",
      "/start - приветствие",
      "/convert <сумма> <из валюты> <в валюту> - конвертация, например /convert 100 USD EUR",
      "/weather <город> - погода сейчас, например /weather Минск",
      "/joke [категория] - шутка, например /joke programming",
      "/dog - случайное фото собаки",
      "/holidays <код страны> - ближайшие праздники, например /holidays KZ",
      "/fact - случайный факт",
    ].join("\n");
  },
};
