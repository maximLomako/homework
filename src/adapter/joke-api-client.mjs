import { config } from "../config.mjs";

const REQUEST_TIMEOUT_MS = 5000;
const NO_MATCHING_JOKE_CODE = 106;

export const jokeApiClient = {
  // Возвращает { status: "ok", joke }, { status: "no-jokes" } или { status: "unavailable" };
  // joke — { type: "single", text } или { type: "twopart", setup, delivery }
  async getJoke(category) {
    try {
      // Всегда безопасный режим сервиса (FR-2.3)
      const response = await fetch(`${config.jokeApiUrl}/joke/${encodeURIComponent(category)}?safe-mode`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const data = await response.json();

      // Неизвестная категория и категория без безопасных шуток: HTTP 400, code 106
      if (response.status === 400 && data.code === NO_MATCHING_JOKE_CODE) {
        return { status: "no-jokes" };
      }

      if (!response.ok || data.error) {
        console.error("Ошибка сервиса шуток, HTTP-статус:", response.status);
        return { status: "unavailable" };
      }

      if (data.type === "single" && typeof data.joke === "string" && data.joke) {
        return { status: "ok", joke: { type: "single", text: data.joke } };
      }
      if (data.type === "twopart" && typeof data.setup === "string" && typeof data.delivery === "string") {
        return { status: "ok", joke: { type: "twopart", setup: data.setup, delivery: data.delivery } };
      }

      console.error("Сервис шуток ответил в неожиданном формате");
      return { status: "unavailable" };
    } catch (error) {
      // Текст ошибки не логируем: в нём может оказаться адрес запроса
      console.error("Сервис шуток недоступен:", error.name);
      return { status: "unavailable" };
    }
  },
};
