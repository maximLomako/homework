import { uselessFactsApiClient } from "../adapter/useless-facts-api-client.mjs";

// Результат: { status: "ok", text } или { status: "unavailable" }
export const getRandomFactUseCase = {
  async execute() {
    return uselessFactsApiClient.getRandomFact();
  },
};
