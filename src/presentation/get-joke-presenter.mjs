// Тексты ответов на /joke
const FORMAT_HINT = "Формат: /joke или /joke <категория>\nНапример: /joke programming";

export const getJokePresenter = {
  present(result) {
    switch (result.status) {
      case "ok": return this.joke(result.joke);
      case "invalid-request": return this.invalidRequest();
      case "category-not-found": return this.categoryNotFound(result.category);
      default: return this.jokeUnavailable();
    }
  },

  joke(joke) {
    const text = joke.type === "twopart" ? `${joke.setup}\n\n${joke.delivery}` : joke.text;
    return `😄 ${text}`;
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`;
  },

  categoryNotFound(category) {
    return `❌ Не нашёл шуток в категории «${category}».\n${FORMAT_HINT}`;
  },

  jokeUnavailable() {
    return "⚠️ Сервис шуток сейчас недоступен, попробуй позже.";
  },
};
