# Telegram-бот: /weather, /convert, /holidays

Домашнее задание №1 курса AI Fullstack Engineer. Эхо-бот из уроков превращён в бота с полезными командами. Архитектура та же: `presentation → application → adapters`, Hono, webhook через Cloudflare Tunnel.

## Команды

| Команда | Что делает | Источник данных |
|---|---|---|
| `/start` | приветствие и список команд | — |
| `/weather <город>` | текущая погода: температура, небо, ветер, влажность | [WeatherAPI.com](https://www.weatherapi.com/) (нужен ключ) |
| `/convert <сумма> <валюта>` | переводит сумму в доллары США по курсу ЕЦБ | [Frankfurter](https://frankfurter.dev/) (без ключа) |
| `/holidays <код страны>` ⭐ | ближайшие государственные праздники страны | [Nager.Date](https://date.nager.at/) (без ключа) |

### ⭐ Дополнительная команда `/holidays`

`/holidays KZ` показывает пять ближайших государственных праздников страны по её двухбуквенному коду ISO 3166-1. Это помогает заранее понять, когда в стране выходные: планировать встречи с коллегами или поездку и не попасть в день, когда всё закрыто.

## Скриншоты

| `/weather` | `/convert` |
|---|---|
| ![Ответ на /weather](docs/screenshots/weather.png) | ![Ответ на /convert](docs/screenshots/convert.png) |

| `/holidays` ⭐ | Обычный текст вместо команды |
|---|---|
| ![Ответ на /holidays](docs/screenshots/holidays.png) | ![Ответ на неизвестный ввод](docs/screenshots/unknown-input.png) |

## Обработка ошибок

Бот не падает и не молчит. На любой ввод пользователь получает понятный ответ:

- **`/weather`** без города, слишком длинное название, город не найден (WeatherAPI отвечает `400`, код `1006`);
- **`/convert`** без аргументов или с лишними, сумма не число (`abc`, `-5`, `1e5`), ноль, слишком большая сумма, неверный код валюты (`EURO`), валюта не поддерживается (`RUB`: Frankfurter отвечает `404`), конвертация `USD → USD` (решается без запроса к API). Дробную часть можно писать через запятую: `100,5`, регистр валюты не важен: `eur`;
- **`/holidays`** без кода или с неверным кодом (`KAZ`), неизвестная страна (`ZZ`);
- обычный текст, стикер, фото или неизвестная команда: подсказка отправить `/start`;
- **сбой внешнего API** (не 2xx, нет сети, таймаут 10 с): «сервис сейчас недоступен». Статус проверяется через `response.ok`;
- **непредвиденное исключение** в сценарии: роутер команд ловит его и отвечает «Что-то пошло не так». Telegram всегда получает `200`, чтобы не присылать тот же update повторно.

Команды понимаются и в виде `/weather@имя_бота`, и в любом регистре.

## Структура

```
index.mjs                       запуск сервера и регистрация webhook
presentation/
  http-app.mjs                  Hono-приложение, монтирует /telegram
  telegram-webhook-router.mjs   POST /telegram/webhook: секрет, разбор update
  telegram-command-router.mjs   команда + аргументы → use case, перехват ошибок
application/
  start-use-case.mjs
  get-weather-use-case.mjs
  convert-to-usd-use-case.mjs
  get-holidays-use-case.mjs
  unknown-input-use-case.mjs
  unexpected-error-use-case.mjs
adapters/
  telegram-api-client.mjs       sendMessage, setWebHook
  weather-api-client.mjs        WeatherAPI.com → { ok, weather } | { ok: false, reason }
  frankfurter-api-client.mjs    Frankfurter → { ok, rate, date } | { ok: false, reason }
  nager-date-api-client.mjs     Nager.Date → страна и праздники
  json-http-client.mjs          GET с таймаутом, не бросает исключений
docs/c4/                        C4-диаграммы: context, container, component, deployment (.puml и картинки .png)
```

Адаптеры только ходят во внешние API и приводят ответ к простому объекту. Текст для пользователя формируют use case'ы.

## Запуск

1. Установить зависимости:
   ```bash
   npm install
   ```
2. Создать `token.mjs` по образцу `token.example.mjs`: токен бота от BotFather, секрет webhook и ключ WeatherAPI. Файл в `.gitignore`.
3. В одном терминале поднять туннель и скопировать адрес `https://xxx.trycloudflare.com`:
   ```bash
   npm run tunnel
   ```
4. В другом терминале запустить бота с этим адресом:
   ```bash
   PUBLIC_URL=https://xxx.trycloudflare.com npm start
   ```
   В логе должно появиться `setWebhook: { ok: true, ... }`.
