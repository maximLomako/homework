// Тексты ответов на /fact
export const getRandomFactPresenter = {
  present(result) {
    return result.status === "ok" ? this.fact(result.text) : this.factUnavailable();
  },

  fact(text) {
    return `🧠 ${text}`;
  },

  factUnavailable() {
    return "⚠️ Сервис фактов сейчас недоступен, попробуй позже.";
  },
};
