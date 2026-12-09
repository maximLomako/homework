// Текст приветствия на /start
export const startGreetingPresenter = {
  greeting({ firstName }) {
    const hello = firstName ? `👋 Привет, ${firstName}!` : "👋 Привет!";
    return [
      `${hello} Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и показывать праздники.`,
      "Попробуй, например:",
      "/convert 100 USD EUR",
      "/weather Минск",
      "/joke programming",
      "/dog",
      "/holidays KZ",
    ].join("\n");
  },
};
