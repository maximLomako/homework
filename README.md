# Telegram-бот: /weather, /convert, /joke, /dog, /holidays, /fact

Домашнее задание №2 курса AI Fullstack Engineer. Бот из домашки 1 переехал в слои `src/`, получил конфигурацию из переменных окружения, endpoint `/health`, деплой на Render и две новые команды `/joke` и `/dog`, а также ⭐ `/holidays`, `/fact` и пересчёт в несколько валют в `/convert`.

- Бэкенд в продакшене: https://homework-week2-re0c.onrender.com
- Health endpoint: https://homework-week2-re0c.onrender.com/health, отвечает `200` и `{"status":"ok"}`
- Репозиторий: https://github.com/maximLomako/homework/tree/week2

Бесплатный Render засыпает после 15 минут без запросов, первый ответ после паузы может прийти с задержкой.

## Команды

| Команда | Что делает | Источник данных | Ключ |
|---|---|---|---|
| `/start` | приветствие и примеры команд | - | нет |
| `/weather <город>` | текущая погода | [WeatherAPI.com](https://www.weatherapi.com/) | да (`WEATHER_API_KEY`) |
| `/convert <сумма> <из> <в> [ещё валюты]` | конвертация валют по курсу ЕЦБ, до 5 целевых валют сразу: `/convert 100 USD EUR RUB` | [Frankfurter](https://frankfurter.dev/) | нет |
| `/joke [категория]` | случайная шутка (single и twopart), по умолчанию категория `Any`, включён `safe-mode` | [JokeAPI](https://v2.jokeapi.dev/) | нет |
| `/dog` | случайное фото собаки (именно фото, не ссылка) | [Dog CEO](https://dog.ceo/dog-api/) | нет |
| `/holidays <код страны>` ⭐ | ближайшие государственные праздники | [Nager.Date](https://date.nager.at/) | нет |
| `/fact` ⭐ | случайный факт на английском | [Useless Facts](https://uselessfacts.jsph.pl/) | нет |

Любой другой текст: бот присылает список команд. Команды понимаются в любом регистре и в виде `/joke@имя_бота`.

## ⭐ Свои доработки

**`/holidays <код страны>`** (из домашки 1, [Nager.Date](https://date.nager.at/)) показывает до пяти ближайших государственных праздников страны по коду ISO 3166-1, например `/holidays KZ`. Помогает заранее понять, когда в стране выходные: не назначить встречу или поездку на нерабочий день. Проверка: `/holidays KZ` (список), `/holidays KAZ` (подсказка формата), `/holidays ZZ` (неизвестная страна). Спецификация: [docs/specs/05-holidays.md](docs/specs/05-holidays.md).

**`/fact`** ([Useless Facts](https://uselessfacts.jsph.pl/), поле `text`) присылает случайный факт на английском: короткая команда без аргументов, чтобы бот иногда просто развлекал. Проверка: `/fact` дважды подряд (обычно два разных факта), `/fact please` (лишнее слово игнорируется). Спецификация: [docs/specs/07-fact.md](docs/specs/07-fact.md).

**`/convert` в несколько валют** ([Frankfurter](https://frankfurter.dev/)) пересчитывает сумму сразу в несколько валют, до пяти, одним сообщением и одним запросом к API. Проверка: `/convert 100 USD EUR RUB GBP` (три валюты), `/convert 100 USD EUR` (одна валюта, ответ как раньше), `/convert 100 USD EUR XXX` (неизвестная валюта), `/convert 1 USD EUR RUB GBP JPY CNY CHF` (больше пяти валют). Спецификация: [docs/specs/06-multi-currency.md](docs/specs/06-multi-currency.md).

Все доработки сделаны по той же цепочке: спецификация, use case диаграмма, C4, адаптер, use case, presenter, маршрут в роутере.

## Архитектура

Слои `src/presentation` → `src/application` → `src/adapter`; `src/index.mjs` только собирает запуск. У каждой команды свой use case и свой presenter (`<сценарий>-presenter.mjs`), use case возвращает данные `{ status, ... }`, presenter превращает их в текст. Парсинг команды остаётся в presentation. Маршрут в `telegram-command-router.mjs` возвращает ответ в виде `{ text }` или, для фото, `{ photoUrl, failureText }`; отправляет его роутер через `telegram-api-client`. Конфигурация: `src/config.mjs` из переменных окружения. Правила слоёв и именования: [AGENTS.md](AGENTS.md). Диаграммы: [docs/c4/](docs/c4/) (контекст, контейнеры, компоненты по сценариям, deployment локальный и production), сценарии пользователя: [docs/use-cases/user/](docs/use-cases/user/), спецификации: [docs/specs/](docs/specs/).

## Обработка ошибок

Бот не падает; на ввод пользователя и на сбои внешних сервисов отвечает понятным сообщением:

- неверный ввод (`/joke programming please`, `/holidays KAZ`, `/holidays` без кода) и неизвестные значения (`/joke foo`, `/holidays ZZ`): понятное сообщение и подсказка формата;
- сбой внешнего API (не 2xx, нет сети, пустой или неожиданный ответ, таймаут 5 секунд): у каждой команды свой ответ вида «Сервис шуток сейчас недоступен, попробуй позже»; статус проверяется через `response.ok`;
- Telegram не принял фото: «Не получилось отправить фото, попробуй ещё раз»;
- запрос на webhook с неверным или отсутствующим секретом получает `401`;
- непредвиденное исключение при обработке update ловится и пишется в лог, Telegram получает `200`, чтобы не присылать update повторно; пользователю в этом случае ничего не отправляется.

## Запуск локально

Нужны Node.js 24, pnpm и cloudflared (для `pnpm tunnel`).

```
cp .env.example .env     # подставь TELEGRAM_TOKEN, TELEGRAM_WEBHOOK_SECRET, WEATHER_API_KEY
pnpm install
pnpm tunnel              # в отдельном терминале: Cloudflare Tunnel, выдаст https://<слова>.trycloudflare.com
# впиши этот адрес в PUBLIC_URL в .env
pnpm start               # читает .env, затем .env.local
```

Обязательны `TELEGRAM_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `WEATHER_API_KEY` и `PUBLIC_URL`: без любой из них бот падает на старте и называет недостающую. У `PORT` и `*_API_URL` есть значения по умолчанию; для `*_API_URL` явно заданное пустое значение тоже приводит к падению. `.env` и `.env.local` в git не попадают, шаблон: [.env.example](.env.example). `.env.local` перекрывает `.env`: в нём можно проверить сбой сервиса, подставив неверный адрес и перезапустив бота: `JOKE_API_URL=https://v2.jokeapi.invalid`, `DOG_API_URL=https://dog.ceo/apix`, `HOLIDAYS_API_URL=https://date.nager.at/apix`, `FACT_API_URL=https://uselessfacts.jsph.pl/apix`. Ожидание: бот отвечает «Сервис ... недоступен», а остальные команды работают.

## Деплой на Render

1. На Render: New → Blueprint, репозиторий `maximLomako/homework`, ветка `week2`. Сервис описан в [render.yaml](render.yaml) (план `free`, `pnpm install --frozen-lockfile`, `pnpm start`).
2. Секреты `TELEGRAM_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `WEATHER_API_KEY` и `PUBLIC_URL` (адрес сервиса) вводятся в Render при создании Blueprint (`sync: false`), в репозитории их нет. После правки секретов нужен новый деплой. Адрес `https://<сервис>.onrender.com` известен только после создания сервиса: при создании Blueprint введи в `PUBLIC_URL` любой https-адрес-заглушку, затем в Environment впиши настоящий адрес и запусти Manual Deploy.
3. `healthCheckPath: /health`: Render считает сервис живым, когда путь отвечает 2xx.
4. Изменения только в `docs/**` и `*.md` деплой не запускают (`buildFilter`).

## Ручная проверка

Статусы: ✅ проверено. «прод»: настоящий бот в Telegram на Render. «smoke»: заглушки Telegram и внешнего API; «smoke LIVE»: настоящий API, Telegram заглушён (только чтение).

| Сообщение | Ожидаемый ответ | Где проверено | Статус |
|---|---|---|---|
| `GET /health` | `200`, `{"status":"ok"}`, без секретов | smoke; прод | ✅ |
| `/start` | приветствие с примерами шести команд: `/convert`, `/weather`, `/joke programming`, `/dog`, `/holidays KZ`, `/fact` | smoke | ✅ |
| `привет` | «Рад буду помочь, выбери команду:» и список всех команд | smoke | ✅ |
| `/weather Минск` | текущая погода (работает как в домашке 1) | smoke LIVE | ✅ |
| `/convert 10 usd eur` | результат конвертации (работает как в домашке 1) | smoke LIVE | ✅ |
| `/convert 100 USD EUR RUB` | пересчёт в обе валюты одним сообщением | smoke LIVE | ✅ |
| `/convert 100 USD EUR XXX` | «Не знаю такую валюту (XXX)» и подсказка формата | smoke LIVE | ✅ |
| `/convert 1 USD EUR RUB GBP JPY CNY CHF` | «Можно не больше 5 валют за раз» и подсказка формата | smoke LIVE | ✅ |
| `/joke` | случайная шутка | smoke LIVE | ✅ |
| `/joke programming` | шутка из категории Programming | smoke, smoke LIVE, прод | ✅ |
| `/Joke@<имя_бота> PROGRAMMING` | шутка из категории Programming | smoke | ✅ |
| шутка из двух частей | завязка, пустая строка, развязка | smoke | ✅ |
| шутка из одной части | текст шутки | smoke | ✅ |
| `/joke foo` | «Не нашёл шуток в категории «foo»» и подсказка формата | smoke LIVE | ✅ |
| `/joke programming please` | «Не понял запрос» и подсказка формата | smoke | ✅ |
| `/joke` при недоступном JokeAPI | «Сервис шуток сейчас недоступен, попробуй позже»; другие команды отвечают | smoke (отказ имитирован); smoke LIVE с неверным `JOKE_API_URL` | ✅ |
| `/joke`, `/weather Минск`, `/convert 10 usd eur` после доработки | работают как до неё | smoke LIVE | ✅ |
| `/dog` | в чат приходит фото собаки, не ссылка | smoke LIVE (адрес фото получен, `sendPhoto` вызван); прод (фото видно в чате) | ✅ |
| `/dog` два раза подряд | два запроса, два ответа, обычно разные фото | smoke LIVE | ✅ |
| `/Dog@<имя_бота>` в группе | фото собаки | smoke | ✅ |
| `/dog пожалуйста` | фото собаки, лишнее слово игнорируется | smoke | ✅ |
| `/dog` при недоступном Dog CEO | «Сервис с фото собак сейчас недоступен, попробуй позже»; другие команды отвечают | smoke (отказ имитирован); smoke LIVE с неверным `DOG_API_URL` | ✅ |
| `/dog`, Telegram отклонил фото | «Не получилось отправить фото, попробуй ещё раз» | smoke | ✅ |
| `/holidays kz` | «🎉 Ближайшие праздники: Kazakhstan» и не больше 5 строк `дд.мм.гггг - Название (English)` | smoke, smoke LIVE | ✅ |
| `/Holidays@<имя_бота> KZ` | то же, что для `/holidays kz` | smoke | ✅ |
| `/holidays de`, название совпадает с английским | в строке одно название, например `25.12.2026 - Christmas Day` | smoke | ✅ |
| `/holidays` | «Не понял запрос» и подсказка формата | smoke | ✅ |
| `/holidays KAZ` | «Не понял запрос» и подсказка формата | smoke | ✅ |
| `/holidays kz please` | «Не понял запрос» и подсказка формата | smoke | ✅ |
| `/holidays ZZ` | «Не знаю страну с кодом «ZZ»» и подсказка формата | smoke, smoke LIVE | ✅ |
| `/holidays kz` при недоступном Nager.Date | «Сервис праздников сейчас недоступен, попробуй позже»; другие команды отвечают | smoke (отказ имитирован); smoke LIVE с неверным `HOLIDAYS_API_URL` | ✅ |
| `/joke`, `/dog` после добавления `/holidays` | работают как до неё | smoke | ✅ |
| `/fact` | «🧠» и текст факта на английском | smoke, smoke LIVE, прод | ✅ |
| `/fact` два раза подряд | два запроса, два ответа, обычно разные факты | smoke LIVE | ✅ |
| `/Fact@<имя_бота>` в группе | то же, что для `/fact` | smoke | ✅ |
| `/fact please` | факт, лишнее слово игнорируется | smoke | ✅ |
| `/fact` при недоступном Useless Facts | «Сервис фактов сейчас недоступен, попробуй позже»; другие команды отвечают | smoke (отказ имитирован); smoke LIVE с неверным `FACT_API_URL` | ✅ |
| `/joke`, `/dog`, `/holidays` после добавления `/fact` | работают как до неё | smoke | ✅ |

AC-7 спецификации 04-dog говорит о примерах «всех пяти команд». После добавления `/holidays` и `/fact` у бота семь команд, и приветствие `/start` содержит примеры шести из них (всех, кроме самой `/start`), а не четырёх.

## Скриншот

Диалог с ботом в продакшене: `/joke programming`, `/dog`, `/holidays GE`, `/fact`.

<img src="docs/screenshot.png" alt="Диалог с ботом: /joke programming, /dog, /holidays GE, /fact" width="487">
