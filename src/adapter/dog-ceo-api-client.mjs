import { config } from "../config.mjs";

const REQUEST_TIMEOUT_MS = 5000;

export const dogCeoApiClient = {
  // Возвращает { status: "ok", photoUrl } или { status: "unavailable" }
  async getRandomImageUrl() {
    try {
      const response = await fetch(`${config.dogApiUrl}/breeds/image/random`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      // При неверном адресе сервис отвечает HTML с кодом 404, поэтому статус проверяем до разбора JSON
      if (!response.ok) {
        console.error("Ошибка сервиса фото собак, HTTP-статус:", response.status);
        return { status: "unavailable" };
      }

      const data = await response.json();
      if (data.status === "success" && typeof data.message === "string" && data.message.startsWith("https://")) {
        return { status: "ok", photoUrl: data.message };
      }

      console.error("Сервис фото собак ответил в неожиданном формате");
      return { status: "unavailable" };
    } catch (error) {
      // Текст ошибки не логируем: в нём может оказаться адрес запроса
      console.error("Сервис фото собак недоступен:", error.name);
      return { status: "unavailable" };
    }
  },
};
