import { jokeApiClient } from "../adapter/joke-api-client.mjs";

// Категория — одно слово из латинских букв; запятая, плюс и дефис сервис понимает как список категорий
const CATEGORY_PATTERN = /^[a-z]+$/i;

// Результат: { status: "ok", joke } или { status: "invalid-request" | "category-not-found" (+ category) | "unavailable" }
export const getJokeUseCase = {
  async execute({ category = "" }) {
    const trimmedCategory = category.trim();
    if (/\s/.test(trimmedCategory)) return { status: "invalid-request" };

    // Без категории — шутка из любой
    const isAnyCategory = !trimmedCategory;
    if (!isAnyCategory && !CATEGORY_PATTERN.test(trimmedCategory)) {
      return { status: "category-not-found", category: trimmedCategory };
    }

    const result = await jokeApiClient.getJoke(isAnyCategory ? "Any" : trimmedCategory);
    if (result.status === "no-jokes") {
      // Для Any пустого результата быть не должно: это сбой сервиса, а не ошибка пользователя
      return isAnyCategory ? { status: "unavailable" } : { status: "category-not-found", category: trimmedCategory };
    }
    return result;
  },
};
