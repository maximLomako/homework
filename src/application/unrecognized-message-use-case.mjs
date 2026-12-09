// На нераспознанное сообщение бот предлагает список команд; данных для ответа не нужно
export const unrecognizedMessageUseCase = {
  async execute() {
    return {};
  },
};
