## Отчёт по практикуму 6

1. **Установка и запуск.** Версия Node.js 26.13.1 записана в [`.nvmrc`](../.nvmrc). Команды: `npm ci` для установки по [lockfile](../package-lock.json), `Start-Process .\index.html` для запуска на Windows и `npm test` для проверки. Внешних npm-зависимостей нет.
2. **CI.** [Файл workflow](../.github/workflows/ci.yml) запускает `npm ci` и `npm test` на событиях `push` и `pull_request`. Тестируется синтаксис обоих скриптов приложения, добавление, удаление, сохранение и фильтрация задач, поиск и проверка ввода.
3. **Ветка, PR и слияние.** Изменения опубликованы в ветке `feature/ci`. [PR №1](https://github.com/gansik0909090990-del/zadachnik/pull/1) из `feature/ci` в `main` слит после прохождения проверок. Рабочая `main` синхронизирована с коммитом слияния [`a211be6`](https://github.com/gansik0909090990-del/zadachnik/commit/a211be6b75096a62f59f92d307a6304b806c76e6).
4. **Результат.** [Запуск на push](https://github.com/gansik0909090990-del/zadachnik/actions/runs/48353470253/job/148480111005) и [запуск на pull request](https://github.com/gansik0909090990-del/zadachnik/actions/runs/48353548367/job/148480392133) завершились успешно. В логе CI и при запуске из чистого клона: **2 теста прошли, 0 ошибок**.

Терминал не смог подключиться к GitHub при публикации ветки. Коммиты и PR опубликованы через веб-интерфейс GitHub. Ошибок выполнения CI не было.
