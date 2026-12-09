// Приветствие обращается к пользователю по имени из профиля, если оно есть
export const startGreetingUseCase = {
  async execute({ firstName }) {
    return { firstName };
  },
};
