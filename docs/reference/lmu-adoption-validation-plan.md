---
id: docs.reference.lmu-adoption-validation-plan
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: "Проверяемые критерии DX, installed consumers, Host conformance, независимых обновлений, нагрузки и доставки без ложных заявлений поддержки."
related:
  - docs.reference.lmu-adoption-programme
  - docs.reference.lmu-adoption-dx-plan
  - docs.reference.lmu-adoption-multiproject-plan
  - docs.reference.lmu-adoption-operations-plan
  - docs.reference.lmu-adoption-review-record
---

# LMU adoption validation plan

## 1. Что проверяет этот план

Этот документ задаёт acceptance W0–W8 [programme](lmu-adoption-programme.md). Он отделяет уже существующую квалификацию от **будущих** проверок нового DX/consumer пути.

Во время подготовки текущих Markdown-планов выполнены source inspection и content review. Ни proposed A → B quickstart, ни новые workload experiments, ни human trial этим изменением не выполнялись. Новые результаты нельзя приписать старому native run.

## 2. Четыре слоя доказательств

| Слой | Что доказывает | Чего не доказывает |
| --- | --- | --- |
| Docs Protocol | Заявленные metadata/catalog/authority условия | Поведение TypeScript примера и реального Host |
| Strict compiler/public declarations | Пример использует действительный typed public API | Правильную атомарность/очистку/native effects |
| Executable installed/native checks | Реальное поведение выбранного installed artifact и actual owners | Удобство самостоятельного чтения и все будущие среды |
| Fresh-context observation | Участник нашёл и выполнил инструкцию в описанных условиях | Human usability, если участник агент; статистическую массовую надёжность |

Исходные failed attempts и incomplete cleanup сохраняются. Повторный успех не меняет их результат. Skipped/not selected/queued не становятся PASS.

## 3. Карта приёмки и существующие владельцы

| ID | WP | Сценарий | Обязательное наблюдение |
| --- | --- | --- | --- |
| A01 | W0/W1 | Установка outside producer checkout | Точный archive/SRI, ordinary lock, public entry, отсутствие src alias |
| A02 | W1 | Полезная A | Реально вычисленный business result и actual generation |
| A03 | W1 | Held A → publish B → new B → finish A | B полезна до отпускания A; nested A после await остаётся A |
| A04 | W1/W2 | Incompatible candidate | Отказ до candidate evaluation/acquisition |
| A05 | W1/W2 | Initial construction failure | Initial owner остаётся у caller и доступен для cleanup |
| A06 | W2 | Восемь authority laws | Настоящий выбранный owner, independent head и original receipts |
| A07 | W2/W4 | Lost acknowledgement/pending original | Unknown не превращается в refusal; reconcile относится к исходной попытке |
| A08 | W4 | Committed, failed adoption | Полезный probe не переписывает факт публикации |
| A09 | W4 | Late/failed cleanup | Exact owner, original flight, truthful debt; B/sibling сохранены |
| A10 | W3 | Два независимых consumer | Общий contract reused, authority/state/pins одного не меняют другого |
| A11 | W3/W6 | Library dependency upgrade | Изолированный новый installed pin и actual consumer validation |
| A12 | W4/W5 | Limits/retention exhaustion | Definite admission refusal без silent receipt/debt eviction |
| A13 | W5 | Repeated updates и shutdown | Реальные resource/hold observations; honest completion |
| A14 | W6 | Package/profile boundaries | Root usable без mandatory optional peers; exact runtime claims |
| A15 | W7 | Fresh reader воспроизводит опубликованный путь | Исходные steps/failures/help/time и полезный результат |
| A16 | W8 | PR и разрешённая доставка | Reviewed head, применимые success checks, merge и resulting-main facts |

Это карта требований, а не поручение написать 16 новых тестов. Сначала сослаться на существующий тест, если он уже проверяет нужный consumer path. Новый regression добавляется только для отсутствующего observable discriminator.

Основные existing targets: [packed consumer](../../tests/module/packed-consumer.test.ts), [consumer contract](../../tests/module/consumer-contract.ts), [authority laws](../../tests/module/authority-contract.test.ts), [portable](../../tests/qualification/portable-document/README.md), [composed](../../tests/qualification/composed-document/README.md), [Desktop](../../tests/qualification/desktop-document/README.md), [qualification matrix](../research/foundation-qualification-matrix.md).

## 4. W1: first-use acceptance без тяжёлого qualification setup

Existing packed harness уже создаёт isolated ordinary/resources/testing consumers, компилирует public declarations, проверяет installed bytes и запускает runtime invocation. Расширить его до actual A → B.

Текущий harness пакует producer checkout и сравнивает установку с ним. Этот проход сохраняется как current-source regression result. A01 и W7 дополнительно воспроизводят **retained artifact и опубликованный install path пользователя** через тот же reused harness; retained bytes проверяются по своему manifest/SRI. Успех локального freshly packed artifact не подменяет этот результат и не даёт права перепаковать immutable archive.

Обязательные условия:

1. Runtime consumer импортирует `live-module-updates`, optional entries только для выбранного маршрута.
2. Build/test используют реально установленные declarations и exact qualified compiler/runtime.
3. Обычный пользователь не выполняет producer-wide PostgreSQL/Electron/signing setup.
4. ES-only public declaration boundary сохраняется отдельной проверкой, даже если Node example использует native facilities.
5. Полезные A/B results вычисляются самими реализациями.
6. Held A действительно admitted до публикации B.
7. После publication новая invocation даёт B до освобождения A.
8. Nested invocation A после await сохраняет её generation.
9. Cleanup observer относится к исходному owner; наблюдение callback не выдаётся за освобождение OS-ресурса без native witness.
10. Закрытие сохраняет original report и current ownershipReleased.

Первый учебный owner может быть простым in-process owner. Тогда доказательство ограничивается его контрактом. FD/DOM/process cleanup продолжают доказывать existing actual native campaigns; fake counter не заменяет их.

Не ждать `UpdateHandle.completion` внутри удерживающей A, если completion зависит от её retirement. Использовать явное publication observation и позднее разрешить original work.

## 5. W2: содержательность authority qualification

Все восемь laws выполняются через существующий runner-neutral kit.

### Обязательные дискриминаторы

- Native head observation независима от `authority.read` под тестом.
- Basis действительно изменяет owner condition; свежий basis при той же бизнес-допустимости проходит.
- Lost ACK скрывает ответ действительной mutation; commit не придумывается assertion.
- Pending request остаётся capable of commit, поэтому original outcome неизвестен.
- Receipt immutable и связан с полным исходным payload.
- Setup, release и teardown сохраняют initial failure и cleanup failure отдельно.
- Teardown не может управлять fixture, которая не вернулась: partial setup остаётся у factory owner.

Существующие rejecting controls не копировать. Если новый adapter проходит только через fake controls или общий отказ на любой publish, это не qualification.

## 6. W3: несколько потребителей и разные версии

Минимальная проверка сначала использует existing independent Host и isolated installs. Если имеющееся evidence уже покрывает одинаковый путь, добавить navigation/recipe, а не переименованный duplicate campaign.

Для нового multi-project path зафиксировать:

- shared contract artifact и потребители A/B;
- отдельные locks/state/head/domain и actual owners;
- update A при неизменных inputs B;
- unsupported combination, которая отказывается до candidate effects;
- independent cleanup и отсутствие cross-owner mutation;
- прежний accepted dependency pin B остаётся воспроизводимым.

Не заявлять distributed transaction между A/B. Typecheck 1000 entries и successful source composition не измеряют 1000 concurrent live updates.

## 7. W4: проверка runbooks

Каждый документированный action должен иметь известный source contract и meaningful scenario. Допустим reuse existing case без нового теста.

Проверить минимум:

- unknown → same original reconcile;
- terminal rejected receipt либо definite refused → сохранение соответствующего original outcome и новая подготовленная transition, если нужна;
- committed + failed/superseded adoption → точные раздельные факты;
- retained work → ожидание actual settlement;
- pending cleanup → без concurrent retry;
- settled eligible debt → explicit retry, original report неизменён;
- shutdown incomplete → current ownership остаётся видна;
- history exhaustion → refusal, без silent eviction.

Если output нужен агенту, использовать actual discriminated types. Не создавать Markdown-wide string checker, который подтверждает только наличие нужных слов и не наблюдает поведение.

## 8. W5: bounded performance и repeated-update campaign

### 8.1. Сначала определить вопрос

Не проводить общий benchmark «кто мощнее» без одинаковой семантики. Для LMU сначала нужны ответы:

- сколько стоит invocation относительно того же static capability;
- как изменяется latency при preparation/publication и held predecessor;
- сколько поколений/owners удерживается при update churn;
- прекращается ли рост фактически живых native owners после settling;
- как ведёт себя система при declared capacity exhaustion и recovery.

### 8.2. Experimental design

| Параметр | Правило |
| --- | --- |
| Inputs | Exact source/archive/lock/runtime/compiler/OS/hardware и workload seed |
| Baseline | Та же useful capability и state policy без live coordination; одинаковая полезная работа |
| Warmup | Отдельная recorded фаза; не включать compilation/download в invocation latency |
| Workloads | Steady calls; updates без удержания; held A; rejected candidate; cleanup debt/recovery |
| Concurrency | Явные выбранные уровни в пределах maxActiveWork; отсутствие спроса вне профиля не скрывать |
| History | Число принятых attempts укладывается в explicit maxAttempts; failure attempts тоже учитываются |
| Repetitions | Сначала pilot, затем небольшой фиксированный набор независимых repetitions с сохранёнными raw results |
| Metrics | Count, errors, p50/p95/p99 при достаточном sample, phase durations, active/retained owners, native resources |
| Duration | Выбирается после pilot под существующий CI budget; длительный soak — отдельный запуск, не каждый docs PR |
| Completion | Logical outcomes и actual resource settlement проверяются отдельно |

Конкретные numeric workload limits задаются в TEST profile implementation и сохраняются в receipt. Они не становятся production defaults. Если attempt history исчерпана, подтвердить отказ. Нельзя очищать history внутри одного runtime ради продолжения красивого графика.

Для длительного прогона можно использовать последовательно закрываемые sessions только если каждая действительно завершила ownership, а отчёт явно показывает смену session. Это не доказывает бесконечную работу одной session.

### 8.3. Наблюдения и интерпретация

- Functional correctness gate должен быть детерминирован; timing threshold вводится после baseline и оценки разброса.
- Указать sample size для tail percentile; не публиковать p99 по нескольким десяткам вызовов как устойчивую оценку.
- RSS/heap — trend и контекст GC/allocator, а не единственное доказательство leak.
- Actual FD/listener/process counts проверять независимым native observer.
- Busy-loop polling и неограниченная генерация work не являются репрезентативным workload.
- Внешняя registry/network/download задержка отделяется от core operation.
- Не задавать обещания throughput или latency для всех проектов по одному test Host.

Если compare с OpenClaw будет отдельно поручен, сначала согласовать одинаковую useful capability, overlap/serialized policy, trust/effect rules, artifact phase и ресурсный profile. Источники и прочитанные competitor tests текущего исследования не считаются исполненным benchmark.

## 9. W7: наблюдение за самостоятельным использованием

Точный protocol и recording поля описаны в [DX plan](lmu-adoption-dx-plan.md#8-w7-воспроизведение-свежим-агентом).

Предлагаемый sample — три независимых fresh-agent contexts. Указать prior exposure, package cache, tool availability и кто вмешивался. Сравнивать время чтения/работы отдельно от CI/network/setup waits.

Успешный результат требует actual installed example и полезного A → B. Ответ агента «понял» и написанный код без выполнения не считаются прохождением. Если окружение не позволяет выполнить native профиль, это явно ограниченная observation, а не провал библиотеки.

Human #46 проверяется только настоящим участником. Ни этот план, ни агент, ни CI не могут поставить humanTrial=true.

## 10. W8: порядок проверки и доставки будущей реализации

1. Прочитать current main, relevant instructions, owning contracts и existing PR.
2. Сформировать bounded diff и meaningful acceptance; не расширять scope paused owners.
3. Создавать новый документ через installed Docs Protocol preview/reviewed digest/apply route, когда доступна исполнительная среда; existing documents редактировать в их accepted authority.
4. Выполнить `pnpm docs:protocol:check` для documentation/source semantics.
5. Выполнить applicable installed/native cases для реально изменившегося поведения.
6. Push полезного commit сразу через разрешённый repository route.
7. Провести независимое содержательное/code review, исправить concrete findings.
8. Дождаться всех применимых required checks на точном head штатно. Путь, который selector не выбрал, фиксировать как not selected.
9. Перед merge проверить actual identity/permissions/rulesets и applicable maintainer exception. Исключение не отменяет required checks и не создаёт фиктивное APPROVED.
10. Выполнить разрешённый merge с full expected head, затем проверить resulting main и его выбранные runs.

Новый workflow, dependency upgrade или снижение existing gate не требуется для DX-плана. Не перезапускать успешные jobs только ради получения другого номера run. Исправленная failure остаётся в evidence вместе с её причиной.

## 11. Что означает PASS для программы

| Уровень | Условие |
| --- | --- |
| План подготовлен | Подробные steps/owners/dependencies/acceptance/estimates, источники и review corrections доступны |
| Документы технически проверены | Actual Docs/связанные checks на точных файлах; tool output не выдуман |
| DX реализован | Опубликованный путь действительно воспроизводится на installed artifact |
| Library profile квалифицирован | Applicable current native + authority + package evidence соответствует source |
| Consumer принят | Его собственные ports/state/effects/limits и installed artifact проверены его владельцем |
| Broad operational confidence | Есть реальные workload/maintenance/adoption наблюдения достаточной длительности и разнообразия |

Один уровень не подменяет следующий. Merge этого planning packet не повышает автоматически readiness score и не устанавливает новый production API.
