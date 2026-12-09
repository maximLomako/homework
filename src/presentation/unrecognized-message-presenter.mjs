// Текст ответа на нераспознанное сообщение
export const unrecognizedMessagePresenter = {
  commandList() {
    return [
      "Рад буду помочь, выбери команду:",
      "/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR",
      "/weather <город> — погода сейчас, например /weather Минск",
    ].join("\n");
  },
};
