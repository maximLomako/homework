import { config } from "../config.mjs";

const REQUEST_TIMEOUT_MS = 5000;

export const uselessFactsApiClient = {
  // Возвращает { status: "ok", text } или { status: "unavailable" }
  async getRandomFact() {
    try {
      const response = await fetch(`${config.factApiUrl}/facts/random?language=en`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      // При неверном пути сервис отвечает text/plain с кодом 404, поэтому статус проверяем до разбора JSON
      if (!response.ok) {
        console.error("Ошибка сервиса фактов, HTTP-статус:", response.status);
        return { status: "unavailable" };
      }

      const data = await response.json();
      if (typeof data.text === "string" && data.text.trim() !== "") {
        return { status: "ok", text: data.text };
      }

      console.error("Сервис фактов ответил в неожиданном формате");
      return { status: "unavailable" };
    } catch (error) {
      // Текст ошибки не логируем: в нём может оказаться адрес запроса
      console.error("Сервис фактов недоступен:", error.name);
      return { status: "unavailable" };
    }
  },
};
