---
id: docs.reference.lmu-adoption-programme
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: "Подробная программа DX и повторяемого внедрения LMU: границы, зависимости, оценки, критерии готовности и отдельные владельцы."
related:
  - docs.reference.lmu-adoption-dx-plan
  - docs.reference.lmu-adoption-multiproject-plan
  - docs.reference.lmu-adoption-operations-plan
  - docs.reference.lmu-adoption-validation-plan
  - docs.explanation.lmu-openclaw-comparison
  - docs.reference.lmu-adoption-review-record
---

# LMU adoption programme

## 1. Назначение и статус

Дата исследования: **2026-12-11**. Это предложенный следующий этап после закрытого технического объёма LMU. Владелец поручил подготовить подробные планы массового внедрения, developer experience, сопровождения и использования в нескольких проектах, а также объективное сравнение с OpenClaw.

Первый пакет был поручен как **планы и исследование** и доставлен в [PR #62](https://github.com/agent-teams-ai/live-module-updates/pull/62). После его доставки владелец 2026-12-11 прямо поручил реализовать программу и довести её end-to-end. Этот successor исполняет W0–W8 в LMU fixtures и установленном consumer. Он не начинает интеграцию реальных продуктов или разработку Runtime/Custody Keeper: их пауза до прямого «ГО» сохраняется. Реализации GM и EF/plugins имеют собственных владельцев.

Цель следующего LMU-инкремента: новый разработчик или агент устанавливает точный пакет, выбирает поддерживаемый режим, выполняет полезное обновление A → B и понимает отказ/неопределённость/очистку без чтения внутренних реализаций и без копирования механизма обновления в приложение.

Этот файл — **единственный список work packages этой программы**. Подчинённые документы детализируют исполнение, но не заводят собственный список выполненных этапов. Текущее доказательство поддержки остаётся в [qualification matrix](../research/foundation-qualification-matrix.md); фактическое исполнение W0–W8 записывается здесь ссылками на соответствующий PR и исходные результаты.

## 2. Как читать пакет

| Документ | На какой вопрос отвечает |
| --- | --- |
| Этот programme | Что именно делать, в каком порядке, кем, какой объём и когда этап завершён |
| [DX plan](lmu-adoption-dx-plan.md) | Как устроить первый полезный путь, recipes, ошибки и работу нового агента |
| [Multi-project plan](lmu-adoption-multiproject-plan.md) | Что переиспользовать между проектами; где проходят границы пакетов, состояния и версий |
| [Operations plan](lmu-adoption-operations-plan.md) | Как сопровождать unknown, удержанные поколения, cleanup debt, лимиты и обновления |
| [Validation plan](lmu-adoption-validation-plan.md) | Какие реальные проверки нужны; как измерять нагрузку, удобство и готовность |
| [OpenClaw comparison](../explanation/lmu-openclaw-comparison.md) | Что подтверждено в обеих системах и какие выводы допустимы |
| [Review record](lmu-adoption-review-record.md) | Какие источники проверены, что исправлено в раундах ревью и что не выполнялось |

Короткий путь читателя: programme → выбранная часть → указанный существующий исходник. Чтение всех исторических исследований не должно стать обязательным условием первого использования.

## 3. Исходное состояние и границы доказательств

LMU source baseline: [9fe378faf3f6f8dbc349b77812960107d4405714](https://github.com/agent-teams-ai/live-module-updates/commit/9fe378faf3f6f8dbc349b77812960107d4405714). У него production tree `src` — `177d102b85c34523cf9d5f6ecf8ba1dccf648bef`, совпадающий с production tree сохранённого квалифицированного producer. Commit документации, producer commit и retention commit — разные идентичности.

[Native run 48819127923](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48819127923) проверил Node 24.22.3 и 26.12.1, по 138/138 в каждом выбранном runtime. Эти результаты принадлежат именно своему source/run. Они не являются исполнением предлагаемого DX-пути или нагрузочным benchmark. Состав вложенных отчётов нельзя складывать в новый «общий» счётчик тестов.

Существуют реализованные и проверенные bounded references: обычный Node/Chromium, GM composition, signed EF preparation, PostgreSQL/process recovery, Electron/Linux management, finite scoped stream. Старую обзорную строку документа нельзя использовать как доказательство, что более позднего reference вообще нет.

Текущие owning contracts:

- [ADR-0001](../decisions/0001-cooperative-update-profile.md): trusted cooperative baseline, finite work и явные владельцы.
- [ADR-0003](../decisions/0003-composed-runtime-ownership.md): construction, transfer и truthful cleanup ownership.
- [ADR-0004](../decisions/0004-scoped-document-stream-reference.md): ограниченный потоковый reference.
- [ADR-0005](../decisions/0005-postgresql-authority-reference.md): выбранные PostgreSQL/process/Desktop границы.
- [ADR-0007](../decisions/0007-dual-node-private-qualification.md): точные runtime и частная поставка.
- [Usage](../architecture/cooperative-operation-usage.md): действующие public contracts и обязанности Host.
- [Retained archive](../../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md): точные байты поставки и исходные receipts.

Первоначальная инженерная оценка: core 8/10, контролируемое внедрение 7/10, самостоятельное массовое внедрение 6/10. Это качественная оценка пригодности по этим источникам. Она не означает «40% кода отсутствует», вероятность отказа или проведённый сравнительный benchmark.

## 4. Что означает массовое внедрение

Здесь это повторяемое использование одним и тем же библиотечным механизмом в независимых потребителях:

1. Потребитель выбирает явно поддерживаемый профиль.
2. Его dependency lock однозначно фиксирует фактически установленные байты.
3. Его Host сохраняет собственные authority, state/effects, grants и physical lifetime.
4. Общие механизмы и capability contracts используются повторно.
5. Изменение одного проекта не требует синхронно менять все остальные.
6. Проблему можно диагностировать по исходной операции и владельцу без чтения LMU internals.
7. Применимые проверки и дальнейшее сопровождение понятны следующему разработчику.

Массовое внедрение не вводит обещание «любой код/любая среда/любая нагрузка». Более сильный профиль сначала получает своего владельца, контракт и отдельные доказательства.

## 5. Решения программы

| Решение | Выбранный путь | Почему |
| --- | --- | --- |
| Первый путь | Установленный ordinary package и существующий packed-consumer harness | Именно здесь не хватает короткого полезного A → B; упаковка уже проверяется |
| Core/API | 0 обязательных production-изменений | Новый API ещё не обоснован наблюдаемой friction или дефектом |
| Composition/lifetime | Existing GM/Resources при выборе потребителя | Один graph owner и один physical cleanup owner |
| Signed delivery | Existing EF path, отдельная дорожка | Не превращать артефактную инфраструктуру в prerequisites простого consumer |
| Host conformance | Existing `live-module-updates/testing` в runner потребителя | Не копировать laws и не создавать второй test framework |
| Package distribution | Текущая immutable private delivery | Public npm не является необходимым условием |
| Несколько проектов | Независимые pins и scoped consumer PR | Нет скрытого fleet-wide upgrade coordinator |
| Стабильность | Сначала описать точный поддерживаемый набор; формализовать policy без неподтверждённых обещаний | Private SPI и все будущие версии не становятся стабильными от новой инструкции |
| Исследование удобства | Fresh-context agent exercises; human observation отдельно | Машинные данные полезны, но не подменяют человеческие |
| Новая общая обёртка | Только после двух фактических совпадений семантики | Похожая сигнатура двух портов недостаточна для новой abstraction |

## 6. Work packages и зависимости

На момент подготовки PR #62 все этапы были **planned**. Теперь выполняется утверждённая реализация; таблица ниже сохраняет принятый объём, а текущие результаты находятся в execution ledger после неё.

| ID | Конкретный результат | Основные существующие точки изменения | Зависимости |
| --- | --- | --- | --- |
| W0 | Один текущий вход и однозначный выбор ordinary / GM / signed / native profile | README, docs/README, agent reference, существующая qualification navigation | Нет |
| W1 | Внешний installed consumer делает полезный A → B при удержанной A и корректно закрывается | packed-consumer.test.ts, consumer-contract.ts, usage и короткий tutorial | W0 |
| W2 | Recipe трёх Host ports и подключение восьми authority laws к существующему runner | usage, consumer-testing.ts, native-node-authority.ts, authority contract | W0; проверка вместе с W1 |
| W3 | Повторяемое использование общих capability contracts и независимый upgrade потребителей | existing portable/composed examples; consumer lock/receipt observations | W1, W2 |
| W4 | Таблица действий по реальным outcome/holds/cleanup facts, понятные runbooks | usage, existing example output и diagnosis assertions | W2 |
| W5 | Бounded нагрузочные и длительные прогоны с честным сравнением и ресурсными наблюдениями | existing packed/native test infrastructure; отдельные выбранные workload cases | W1, W2, W4 |
| W6 | Поддерживаемые package/runtime/contract identities, изменение pin, maintenance policy | retention guide, package boundary checks, существующая навигация | W0, W3 |
| W7 | Fresh-context воспроизведение полного опубликованного пути и исправление наблюдённых затруднений | точный installed consumer; существующие review/evidence пути | W1–W4, W6; W5 не мешает первому проходу |
| W8 | Review, применимые проверки, обычная доставка и проверка resulting main | Обычный PR/CI процесс LMU | Применяется к каждому доставляемому инкременту |

W5 и документация W6 могут идти параллельно с частью W3/W4. Зависимость одного native профиля не останавливает документацию и ordinary consumer. W7 повторяют только после материального исправления выявленного затруднения, а не ради красивого количества проходов.

### Execution ledger — 2026-12-11

Реализация в [PR #63](https://github.com/agent-teams-ai/live-module-updates/pull/63)
от main `e0b1ce2b67e3aab8a90a24dceea807fd7256f713`.
Локальный результат отдельного сценария не означает завершение полного этапа:
окончательные source/run/merge identities добавляются после их получения.

| WP | Текущее состояние | Реализация и проверяемый результат |
| --- | --- | --- |
| W0 | В работе | Один вход в README/docs/README, tutorial и выбор owning profile |
| W1 | В работе | Maintained installed consumer: A → held A → publish B → useful B → nested A → retire; второй B → C проверяет exact-owner cleanup; initial failure остаётся у caller |
| W2 | В работе | Узкий memory owner и исполнение существующих восьми `authorityContractCases` через установленный testing entry |
| W3 | В работе | Два независимых consumer domains и отдельные installation/lock receipts для retained и freshly packed artifacts |
| W4 | В работе | Public-fact runbooks, имеющиеся recovery discriminators и новый runtime definite-refusal recovery |
| W5 | В работе | Бounded repeated useful updates, static baseline и независимое наблюдение native descriptors |
| W6 | В работе | Exact support inputs, immutable archive и независимая смена dependency pin |
| W7 | Ожидает опубликованный runnable guide | Fresh-context installed reproductions с сохранением фактических ошибок и границ |
| W8 | В работе | Независимое review, exact-head gates, merge и resulting-main verification |

## 7. Оценка объёма и риска

Диапазоны — оценка будущих **изменённых handwritten строк**, не план обязательного роста. Текущий пакет планов, generated output, lockfile churn, архивы и raw evidence в них не входят. Один пример с его assertions считается один раз, даже если он закрывает W1, W2 и W7.

Шкалы: C — сложность (10 сложнее); R — надёжность выбранного инженерного пути (не production probability); E — уверенность в оценке размера; D — детализация до начала исполнения.

| ID | Production LOC | Examples + TEST LOC | Maintained docs LOC | C / R / E / D |
| --- | ---: | ---: | ---: | --- |
| W0 | 0 | 0 | 40–70 | 2 / 9 / 9 / 9 |
| W1 | 0 | 240–390 | 100–160 | 5 / 8 / 8 / 9 |
| W2 | 0 | 70–160 | 50–90 | 5 / 8 / 8 / 9 |
| W3 | 0 | 0–180 | 50–80 | 6 / 8 / 6 / 8 |
| W4 | 0 | 50–100 | 70–120 | 5 / 8 / 7 / 9 |
| W5 | 0 | 180–360 | 80–140 | 6 / 7 / 6 / 8 |
| W6 | 0 | 0–100 | 60–100 | 4 / 8 / 7 / 8 |
| W7 | 0 | 30–60 | 20–40 | 4 / 8 / 7 / 9 |
| W8 | 0 | 0 | 20–40 | 3 / 9 / 8 / 9 |
| **Всего** | **0 обязательных** | **570–1,350** | **490–840** | Сумма не является целью |

Общий baseline: **1,060–2,190** handwritten строк в examples/tests/docs. Единый дополнительный резерв **0–80 production LOC** возможен только при конкретном воспроизведённом LMU-дефекте; он не суммируется по каждому WP и не разрешает новый API заранее. Если выяснится, что нужен новый механизм или существенно больше кода, оформить отдельный bounded successor и пересчитать scope.

Приготовление нового простого реального consumer, у которого уже есть все необходимые owner primitives: предварительно 0–200 строк adapter/composition, 100–350 тестовых и 30–80 документационных. Уверенность 5/10 до чтения его кода. Отсутствующую canonical authority, persistent recovery или native owner нельзя включить в эту оценку как «несколько строк glue».

## 8. Критерии завершения следующего этапа

### Минимальный DX результат

- Внешняя установка по точным опубликованным instructions не обращается к private source aliases.
- Первый полезный сценарий показывает A, удерживает вызов A, активирует B, получает B для новых вызовов и завершает A на её исходном поколении.
- Потребитель понимает, какие три порта он предоставляет и где находятся native/state/effect владельцы.
- `authorityContractCases` подключается без копии laws и нового runner.
- Unknown, refusal и incomplete cleanup ведут к разным понятным действиям.
- Private archive, consumer lock, capability revision, generation и attempt не смешиваются.
- Fresh-agent reproduction сохраняет реальные шаги, ошибки и границы инструмента; human trial не выдумывается.
- Применимые source/native/Docs checks выполнены на точном изменении; итоговый merge проверен штатно, когда реализация будет поручена.

### Переход к оценке «8/10 для массового внедрения в выбранном профиле»

Помимо минимального DX результата нужны подтверждённые независимые consumer journeys, согласованная support/compatibility policy, исполненные workload/resource limits и воспроизводимые operational recovery cases соответствующего профиля. Оценку пересматривают по evidence, не выставляют автоматически за merge документов.

Фактическое принятие реальными продуктами добавляет эксплуатационную уверенность. Оно не становится задним числом gate завершённого библиотечного объёма и не заменяет разрешение владельца конкретного продукта.

## 9. Границы, которые следует удержать при исполнении

- Один runtime owner на activation domain/session; не второй runtime против той же authority.
- LMU library upgrade и application generation upgrade — отдельные операции.
- Синхронный inert `authority.read` нельзя подменять произвольным stale cache для удобства async storage.
- Finite history не удаляется автоматически ради бесконечного обновления.
- Старый код возвращается новым разрешённым поколением против текущих данных и grants.
- Qualified fixture не доказывает production adoption, hostile containment или multi-host failover.
- Нет второго registry, permission store, resolver, resource manager или универсального Host.
- Пауза Runtime/Keeper и ownership GM/EF сохраняются.
- Central ordinary admission и human issue #46 остаются отдельными owning lanes; они не мешают независимым W0–W7.
- Планирование не изменяет required checks, accepted ADR и sealed evidence.

## 10. Как начинать исполнение

Исполнитель читает этот programme и выбранный WP, проверяет текущий main/PR и owning contracts, затем сравнивает предложенный шаг с уже существующим покрытием. Сначала формулирует конкретный неудобный или неверный observable path. Если он уже корректно покрыт и понятен — добавление кода отменяется, остаётся точная ссылка.

W0/W1 — первый инкремент. После его проверки станет видно, нужен ли production helper вообще. До этого новая facade, CLI, scaffolder или общий Host package не предлагаются как обязательная работа.
