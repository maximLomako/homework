import { dogCeoApiClient } from "../adapter/dog-ceo-api-client.mjs";

// Результат: { status: "ok", photoUrl } или { status: "unavailable" }
export const getDogPhotoUseCase = {
  async execute() {
    return dogCeoApiClient.getRandomImageUrl();
  },
};
