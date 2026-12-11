---
id: docs.reference.lmu-adoption-dx-plan
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: "План первого полезного installed-consumer пути, Host recipes, диагностики, документации и независимого воспроизведения LMU."
related:
  - docs.reference.lmu-adoption-programme
  - docs.reference.lmu-adoption-validation-plan
  - docs.reference.lmu-adoption-operations-plan
---

# LMU adoption DX plan

## 1. Результат для пользователя библиотеки

Основной пользователь — разработчик или агент, который впервые подключает LMU в принадлежащий ему Host. Его первая задача: получить полезное поведение A, обновить реализацию до B, сохранить уже принятую работу A и корректно завершить владельцев.

План детализирует W0, W1, W2, W4 и W7 [programme](lmu-adoption-programme.md). Здесь нет отдельного backlog или дополнительных обязательных production LOC.

Developer experience включает понимание гарантий, доступность нужного примера, время до полезного результата, ясность ошибок и стоимость дальнейшего сопровождения. Удобный happy path с неверной ownership-моделью не проходит acceptance.

## 2. Подтверждённая friction в исходном состоянии

Проверен LMU main [9fe378fa](https://github.com/agent-teams-ai/live-module-updates/tree/9fe378faf3f6f8dbc349b77812960107d4405714).

| Наблюдение | Последствие | Предлагаемое исправление |
| --- | --- | --- |
| README сначала разворачивает несколько исторических qualification checkpoints | Новичок должен определить, какой результат относится к его задаче сейчас | Короткий текущий entry; история остаётся доступной по owning links |
| Ordinary installed consumer проверяет invoke/close, но не первый полезный A → B | Установка и полноценное первое применение находятся в разных местах | Расширить существующий consumer; одна инструкция запускает этот же путь |
| Composed reference содержит нужное поведение и богатую квалификацию | Для первого обычного consumer приходится разбираться с contributor-инфраструктурой | Отделить prerequisites потребителя от полного native qualification |
| Usage содержит важные lifetime/authority детали на большой дистанции от установки | Ошибку интеграции легко сделать до прочтения owning contract | Связать каждое обязательное поле конструктора с его owner recipe |
| Исторические обзорные строки описывают ранний baseline | Можно ошибочно решить, что Desktop/streams/recovery отсутствуют полностью | Точечные successor notes с актуальным конкретным profile link |
| Human #46 упоминается как gate без достаточного ограничения области | Непроведённое UX наблюдение выглядит как незавершённая реализация | Явно сохранить open/humanTrial=false и отделить от technical completion |

Это source/navigation findings, а не результаты нового user study. Реальное влияние исправлений измеряется в W7.

## 3. Три входа вместо одного длинного обязательного курса

### Ordinary cooperative consumer

Обязательное: установленный root entry, фактически квалифицированный runtime/компилятор, typed capability, первоначальный native owner, три Host ports и явные finite limits.

Необязательные зависимости не должны появляться случайно через пример. Для этого пути не нужны GM, EF artifact tools, PostgreSQL, Electron или организационный tooling в runtime dependency graph. Его границы — выбранный cooperative профиль; durable/cross-process возможности из названия tutorial не выводятся.

### GM/Resources consumer

Тот же механизм LMU помещается в существующий composition owner. Пример показывает successful initial transfer, failure до публикации roots и порядок shutdown. Resources adapter использует исходный cleanup flight. Читатель использует принятые pins своего проекта и единственную правильную identity соответствующих peers.

### Signed/native consumer

Дополнительные prerequisites появляются только при выборе соответствующего EF/PostgreSQL/Desktop профиля. Указать отдельный список инструментов, поддержанную платформу, точные inputs и existing full command. Один документ не должен заставлять ordinary consumer устанавливать всю эту инфраструктуру.

Текущие источники: [usage](../architecture/cooperative-operation-usage.md), [portable author reference](../../tests/qualification/portable-document/README.md), [composed reference](../../tests/qualification/composed-document/README.md), [Desktop reference](../../tests/qualification/desktop-document/README.md).

## 4. W0: навигация и текущая терминология

1. Определить одну короткую точку входа для первого live update. Она описывает результат, prerequisites, commands, expected observations и cleanup.
2. README даёт три маршрута и ссылку на эту точку входа; исторические receipts остаются отдельным разделом.
3. docs/README отвечает «что читать для задачи», agent reference отвечает «какие constraints сохранить». Не копировать в оба полную спецификацию.
4. Таблицу профилей поддерживать через ссылки на owning ADR/reference. В новом tutorial не создавать ещё одну изменяемую qualification matrix.
5. Уточнить границу human trial #46. Состояние issue не менять и human evidence не создавать.
6. У старой Desktop/stream строки добавить точный successor link, если она вводит в заблуждение. Принятые ADR и sealed evidence не переписывать.
7. Проверить ссылки, metadata, declared owner и reachability через существующий Docs Protocol. Исполнение authoring commands фиксировать отдельно от содержательного ревью.

Acceptance: за один выбранный маршрут читатель узнаёт, что установить, что реализует его Host, как увидеть A → B и какие гарантии этот пример не обещает. Открытые research topics не становятся его случайными prerequisites.

## 5. W1: один реально установленный first-use example

### 5.1. Переиспользовать существующую инфраструктуру

Точки изменения:

- [packed-consumer.test.ts](../../tests/module/packed-consumer.test.ts);
- [consumer-contract.ts](../../tests/module/consumer-contract.ts);
- существующие build/pack helpers и retained archive support contract;
- выбранный короткий tutorial, связанный с usage.

Существующий harness уже создаёт isolated ordinary/resources/testing installations, проверяет exports, declarations, integrity и фактические байты. Сейчас он получает artifact через freshly packed current producer checkout. Не вводить второй package staging runner.

Сохранить эту current-source regression qualification. Для first-use acceptance тот же consumer и переиспользованный installation/compile/assertion path дополнительно получают **exact retained archive/pin из публикуемой инструкции**. Его bytes сверяются с собственным retained manifest/SRI. Нельзя сравнивать retained README/package bytes с изменяемым producer checkout или молча заменять архив локальной пересборкой. Источники и receipts этих двух проходов записываются раздельно.

На исходном checkpoint допустимый retained input находится по immutable [URL архива](https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/e525b13352b2f17c3e04750797ec4fe899eacd5b/tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/live-module-updates-0.1.0.tgz). Его owning [delivery packet](../../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md) содержит SHA-256/SRI и member inventory. Перед исполнением проверить, что выбран именно этот accepted input; moving main не подставляется.

Пример должен быть собран вне producer checkout и импортировать только опубликованные package entries. Нельзя получать working implementation через relative import в src, workspace alias, неявный глобальный package или заглушку declaration.

### 5.2. Полезный сценарий

| Шаг | Действие | Независимое наблюдение |
| --- | --- | --- |
| 1 | Установить точный retained archive по ordinary lock | Реальные package bytes/SRI соответствуют выбранной поставке |
| 2 | Создать initial A и native owner, затем передать его runtime при успешном construction | До transfer cleanup принадлежит caller; после transfer — одному runtime |
| 3 | Выполнить полезный короткий вызов | Результат действительно произведён реализацией A |
| 4 | Начать второй вызов A и удержать его явным fixture gate | Вызов уже принят, ресурс A остаётся живым |
| 5 | Подготовить и опубликовать совместимую B через три public ports | Тот же canonical head, который читает invocation, стал B |
| 6 | Пока A удержана, выполнить новый вызов | Полезный результат B; опубликованный результат не подменён текстовым логом |
| 7 | Разрешить barrier исходного вызова A и дождаться его результата | Её результат и nested work остаются на A; B продолжает работать |
| 8 | Дождаться retirement A | Независимое наблюдение подтверждает release исходного in-process owner; B и sibling сохраняются |
| 9 | Закрыть runtime | Исходный close result и текущее ownershipReleased согласуются с реально завершёнными owners |

Первый учебный owner может быть in-process: наблюдение его cleanup подтверждает этот контракт, а физический release FD/DOM/process остаётся за существующей native campaign. Callback/counter не выдаётся за OS witness.

Первый tutorial ограничить этой историей и одним понятным refusal. Lost ACK, cleanup debt, cancellation и native recovery вынести в последовательные troubleshooting recipes, использующие те же существующие механизмы.

Вывод примера — компактные факты generation/result/held/released, без доказательств через заранее ожидаемые строки. Exact ordering, необходимый для гарантии, проверяется gate/observer, а не случайным sleep.

### 5.3. Что явно объяснить рядом с кодом

- `createUpdateRuntime` требует domainId, initial, authority, compatibility, preparation и limits.
- Initial closure должна быть проверена Host до construction; candidate preflight не выполняется за неё автоматически.
- Один runtime существует на domain/session; конструктор не выбирает глобального владельца.
- На новые вызовы используется facade; retained nested work использует bound context.
- State/effect ports заимствуются у владельца и не удаляются при cleanup поколения.
- Incompatible candidate отклоняется до evaluation.
- Обновление, инициированное внутри retained invocation, не ждёт собственного retirement.
- `Promise.race` с таймаутом меняет только ожидание caller.
- Configuration limits явные; числа fixture не выдаются за production defaults.

Все имена берутся из [public usage](../architecture/cooperative-operation-usage.md) и [root exports](../../src/index.ts). Если полезный пример требует нового root export, сначала показать конкретное недостающее поведение и рассмотреть recipe с уже доступными портами.

## 6. W2: Host recipe и contract kit

### 6.1. Карта constructor field → настоящий owner

| Элемент | Что предоставить | Ошибка, которую recipe должен предотвратить |
| --- | --- | --- |
| Initial owner | Callable и ресурсы уже проверенного поколения | Потеря cleanup, когда construction выбрасывает исключение |
| Compatibility | Inert semantic/schema preflight | Evaluation кандидата до отказа несовместимости |
| Preparation | Синхронное открытие inert custody, далее prepare/actual cleanup | Acquisitions до захвата owner или параллельный cleanup stack |
| Authority | Canonical read, conditional publish, original lookup | Второй active pointer, stale cache, lookup по текущему head вместо исходной попытки |
| Limits | Отдельные finite budgets | Неограниченная history или отбрасывание unresolved ownership |
| Effect receivers | Проверка текущей authority непосредственно при защищённом эффекте | Сохранение generation lease трактуется как вечный grant |

Memory-backed example явно ограничен одним qualifying process/session. Он не рекламируется как production storage adapter. Для native/async authority нужен её уже квалифицированный read/publication contract; обёртка с локальным зеркалом сама по себе не решает consistency.

### 6.2. Подключение laws

Использовать существующий `authorityContractCases(createFixture)` из `live-module-updates/testing`. Recipe показывает регистрацию именованных cases в **существующем** runner потребителя.

Восемь текущих laws:

1. detached-read;
2. canonical-publication;
3. original-payload;
4. stale-head;
5. stale-basis;
6. pending-original;
7. lost-acknowledgement;
8. immutable-receipt.

Не переписывать их assertions в documentation snippet. Source owner — [authority contract](../../src/features/update-operation/testing/authority-contract.ts), [laws](../../src/features/update-operation/testing/authority-laws.ts) и [existing controls](../../tests/module/authority-contract.test.ts).

Recipe обязан отдельно показать independent observeHead, реальное изменение basis, управление исходным pending request и teardown. Действительный fresh-basis candidate должен проходить; иначе любой общий отказ может скрыть отсутствие basis check.

Passing laws квалифицирует эту authority integration. Physical cleanup, actual effect policy, durable recovery и containment требуют собственных native observations выбранного профиля.

## 7. W4: понятные результаты и действия

У каждой ошибки есть три слоя: observed fact, owning component, допустимое действие. Если факты уже доступны в inspect/receipts, сначала улучшить пример и документацию.

Предлагаемая форма текста для человека: «обновление принято / опубликовано / полезное применение подтверждено / старая работа удержана / очистка завершена или требует действия». Форма для агента сохраняет существующие typed outcomes и исходные identities, а не парсинг свободного текста.

Не вводить новый публичный enum или CLI исключительно ради этой таблицы. Если нужен formatter, сначала проверить повторение реальной потребности в двух consumers; оставить его в consumer example до доказанного общего контракта.

Минимальная трассировка:

| Наблюдение | Что должен понять читатель |
| --- | --- |
| Planning `refused` / `failed` | Candidate evaluation ещё не началась; различать semantic refusal и original failure |
| Preparation `failed` | Какие acquisitions уже произошли и кто сохраняет partial/late custody |
| Publication unknown | Нельзя начинать новую попытку как будто исходная точно не случилась |
| Publication committed, adoption failed | Canonical transition произошла; полезное поведение не доказано |
| Retained A | B может работать, но ресурс A пока принадлежит принятой работе |
| Cleanup debt | Логический результат и физическое освобождение — разные факты |
| Original failure + later recovery | Восстановление не переписывает исходный результат |

Подробные действия принадлежат [operations plan](lmu-adoption-operations-plan.md), а не ещё одной независимой runbook копии.

## 8. W7: воспроизведение свежим агентом

Участнику выдать только выбранную опубликованную инструкцию, exact artifact pin и поддерживаемое окружение. Не давать скрытые private hints или историю первоначального исполнителя.

Разделить:

- clean installed consumer без доступа к producer src;
- fresh conversation/context, но честно описанные доступные инструменты и dependency cache;
- human trial, если его отдельно проводит реальный человек.

Зафиксировать: начало/конец; время чтения, выполнения и ожидания инструментов; шаги установки; обращения к дополнительным документам; вопросы о неуказанных prerequisites; authored/generated lines; ошибки; first useful result; A → B witness; cleanup outcome.

Три свежих agent contexts — предлагаемый небольшой качественный sample, а не статистическое исследование. Один failed attempt сохраняется и разбирается; его нельзя заменить успешным прогоном и удалить из истории. Повтор нужен после исправления конкретного препятствия.

Критерий первого прохода: участник завершает выбранный путь без внутренних source imports и подсказки автора. Критерий follow-up: устранённая причина не повторяется в независимом свежем контексте. Время до результата сначала измеряется как baseline; произвольное обещание «за пять минут» не публикуется заранее.

Human #46 остаётся отдельным наблюдением удобства. Agent success не превращается в human success; отсутствие человека не блокирует W0–W7.

## 9. Поддержание документации после первого улучшения

- Каждый public example импортирует public entry и компилируется с реальными declarations.
- Runnable snippet имеет один источник, используемый example/check, либо явную ссылку на него. Не держать две расходящиеся копии.
- Документы с proposed behavior не выглядят как уже доступная API reference.
- Exact evidence использует immutable refs; текущая навигация ведёт к поддерживаемому owning document.
- Новые prerequisites, изменения ошибок и limits сопровождаются обновлением соответствующего recipe в том же PR.
- Интеграционные инструкции не требуют читать все research dossiers.
- При смене package pin обновлять совместимые instructions и meaningful installed check; при исправлении только prose не перепаковывать immutable artifact.

## 10. Выход и handoff

Результат W0–W2 — удобный рабочий путь поверх существующего движка. Результат W4/W7 — способность независимо пройти его и разобраться в ошибках. Это не новая UI-платформа, installer, plugin marketplace или Runtime.

Перед передачей следующему исполнителю указать exact PR/head, выбранный profile, реально выполненные commands, observed friction, исправления и оставшиеся вопросы. Не писать «DX готов на 100%» на основании одного успешного агента.
