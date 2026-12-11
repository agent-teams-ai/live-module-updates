---
id: docs.reference.lmu-adoption-operations-plan
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: "План сопровождения LMU: исходные результаты, unknown, удержание ресурсов, восстановление, limits, support и честные эксплуатационные наблюдения."
related:
  - docs.reference.lmu-adoption-programme
  - docs.reference.lmu-adoption-dx-plan
  - docs.reference.lmu-adoption-validation-plan
---

# LMU adoption operations plan

## 1. Назначение

Этот документ детализирует W4 и эксплуатационную часть W5/W6. Он задаёт содержание будущих коротких runbooks на основе [действующего usage contract](../architecture/cooperative-operation-usage.md). Правила самого движка не переопределяются.

Цель: разработчик, агент или оператор понимает, что именно произошло, какая работа ещё удерживается, какой owner должен действовать и по какому факту можно считать восстановление завершённым.

Новый management UI, telemetry backend, scheduler, permission store или universal recovery service в scope не входят. Существующие observations передаются в уже выбранные интерфейсы потребителя.

## 2. Модель наблюдения: несколько разных фактов

| Факт | Источник/значение | Типичная ошибочная интерпретация |
| --- | --- | --- |
| Installed artifact | Проверенные package bytes и consumer lock | «Пакет установлен, значит приложение уже выполняет B» |
| Prepared candidate | Исходная preparation завершилась под custody своего owner | «Готов, значит опубликован» |
| Publication | Результат исходной authority mutation: committed, rejected с original receipt, definite refused либо unknown; до запроса — not-requested | «Ответ потерян, значит ничего не произошло» |
| Adoption | Полезное наблюдение ожидаемой generation, failed/superseded/no probe | «Committed гарантирует полезную работоспособность» |
| Work/holds | Реальные retained obligations текущих и прежних поколений | «Новый head разрешает удалить старые ресурсы» |
| Original completion | Исходное логическое terminal observation | «После settled больше не осталось native ownership» |
| Current ownershipReleased | Текущее освобождение tracked owners по действительным reports | «Позднее восстановление заменяет исходный failed result» |

Названия отображаемых полей должны совпадать с actual public types. Свободный текст помогает человеку, но agent integration использует discriminated outcomes и original identity.

## 3. Минимальный контекст инцидента

В existing logging/trace/support record потребителя сохранять:

- consumer source, dependency lock и package/input identity;
- profile, domain/session, generation и original attempt ID;
- expected head/basis и подтверждённый current head в допустимой редактированной форме;
- original publication/adoption/cleanup result и current snapshot;
- retained obligations и кто ими владеет;
- применённые reconcile/retry действия с их исходными результатами;
- native evidence выбранного профиля: процессы/FD/listeners/receipts, когда применимо.

Оpaque state/basis и capability inputs не превращать в обязательный дамп пользовательских данных. Owner определяет безопасное диагностическое представление. Сведения в наблюдениях не становятся новым источником authority.

## 4. Runbooks по исходному состоянию

### R1. Publication unknown

**Наблюдение:** исходный publish ещё может commit, ответ потерян или lookup не имеет terminal receipt.

**Действия:**

1. Сохранить original handle/request и его полную identity.
2. Проверить current inspect, original authority/transport и существующий receipt.
3. Выполнить предусмотренный `reconcile()` для той же исходной попытки.
4. Продолжать учитывать candidate, predecessor и все actual authority calls.
5. Если response/lookup ещё выполняется, ждать или восстанавливать его владельца штатно в рамках выбранного профиля.

**Условие выхода:** authority дала immutable terminal result, исходные transport/ownership obligations разрешены по их действительным контрактам. Current head сам по себе не является receipt исходной попытки.

**Запрещённая подмена:** новый attempt с тем же намерением после таймаута как будто старый точно не commit; absent receipt → refusal; удаление candidate custody для освобождения capacity.

### R2. Stale head или basis

**Наблюдение:** terminal `rejected` receipt либо definite `refused` для исходной conditional mutation. Сохранить соответствующий original outcome/request; unknown попытка к этим состояниям не относится.

Различить immutable rejected receipt и definite refused без приписанного ему receipt. Выполнить допустимый discharge/cleanup конкретного кандидата. Прочитать актуальные owner facts, заново проверить compatibility и сформировать **новую** разрешённую transition, если она ещё нужна. Не переписывать payload существующего attempt ID.

Changed basis должен отражать реальное условие владельца. Для диагностики отличать state/schema revision от отозванного grant; это разные причины отказа.

### R3. B committed, useful adoption failed или superseded

Показать publication и useful observation отдельно. Получить actual B/source identity и причину failed probe. Если уже опубликована C, её результат не доказывает adoption B.

Возврат прежнего application-кода выполняется только новой generation/attempt против текущих state/grants/compatibility. Уже принятые внешние эффекты и миграции не отменяются сменой callable.

Условие выхода: текущая разрешённая generation реально даёт полезный результат, а исходные failures остаются доступными. Автоматическое «rollback успешно» без этого evidence недопустимо.

### R4. Удержанная работа A после публикации B

Проверить original accepted calls и зарегистрированные descendants. Admission B и завершение A наблюдаются независимо. Если A соблюдает cooperative contract, её завершение освобождает lifetime обычным путём.

Cancellation или timeout не доказывают physical stop. Блокирующий/игнорирующий отмену код требует действий владельца execution profile; LMU не обещает forced termination.

Условие выхода: именно исходная работа закончилась, exact native owner разрешил retirement; поздний disposer сохранил B и unrelated siblings.

### R5. Cleanup pending, failed или debt

- Pending original native flight: продолжать наблюдать тот же flight.
- Actual rejected cleanup с допустимым retry: использовать явный `retryCleanup()` соответствующего handle/runtime.
- Неполные/невалидные доказательства завершения и `retryable: false`: сохранить custody; не запускать второй cleanup параллельно.
- Settled cleanup debt: определить реального owner и допустимое действие по его native contract.

Поздний success меняет current ownership facts, но не initial report. Debt занимает finite retention capacity до его действительного разрешения.

Условие выхода: native report и независимый witness выбранного профиля подтверждают освобождение. Отсутствие объекта в JS-массиве не доказывает закрытие FD, listener или процесса.

### R6. Capacity отказ

Отдельно разобрать maxAttempts, maxCandidates, maxRetainedPredecessors и maxActiveWork.

| Budget | Что изучить |
| --- | --- |
| Attempts | Сохранённые original attempts; planned history envelope session |
| Candidates | Preparation, unknown publication и actual candidate custody |
| Predecessors | Retained calls, reservations и cleanup debt |
| Active work | Admitted roots и registered descendants во всех поколениях |

Нельзя бесшумно удалять receipts, unknown operations или lifetime obligations. Увеличение лимита — изменение consumer policy с workload evidence. Session renewal принадлежит outer owner и требует корректного завершения/восстановления; это не создание второго runtime над той же authority.

### R7. Shutdown incomplete

Seal новой admission до закрытия parent Resources. Уже принятая работа и original authority calls продолжают учитываться.

Повторный `close()` возвращает исходный close promise; текущий recovery проверяется через inspect и ownershipReleased. Если native owner не завершён, caller не сообщает parent Resources ложный cleanup success.

Условие выхода: либо подтверждённое освобождение, либо честно сохранённая incomplete recovery obligation с владельцем и дальнейшим действием.

### R8. Ошибка construction/preparation

До успешного runtime construction initial owner остаётся у caller. Preparation owner создаётся inert до acquisition/evaluation. Partial и late resources сохраняют исходного владельца даже если dependent root не появился.

Recipe должен показывать handle восстановления, доступный **до** потенциально неудачного создания graph. Недоступный root не может быть единственным местом, где хранится cleanup.

### R9. Crash/restart

Использовать только квалифицированный recovery конкретного профиля. Базовый in-process tutorial не приобретает durable semantics автоматически.

Для PostgreSQL/process/Desktop reference сверяться с [ADR-0005](../decisions/0005-postgresql-authority-reference.md) и его native cases. Не обещать произвольное восстановление effects, power-loss proof, arbitrary descendants или multi-host failover.

Условие выхода определяется actual original receipt/fence/native owners. «Процесс снова запущен» недостаточно.

## 5. Как подключить runbooks без нового control plane

1. Перечислить реальные public facts, уже доступные consumer.
2. Связать их с существующим CLI/API/UI продукта.
3. Для каждого действия указывать precondition, scope и expected evidence.
4. Добавить structured output только на existing owner boundary.
5. Проверить, что observation не выполняет скрытую mutation.
6. Сохранить current authorization для reconcile/retry/rollout действий.

OpenClaw полезен как пример различения local diagnostics, live health и реально applied revision; [сравнение](../explanation/lmu-openclaw-comparison.md) не предлагает перенести его Gateway/registry в LMU.

Новый LMU public observer/helper появляется только если несколько consumers требуют одинаковую семантику, которую невозможно ясно выразить имеющимися facts. До этого достаточно recipe или небольшой example formatter.

## 6. W5: какие эксплуатационные свойства измерить

| Измерение | Зачем | Что контролировать |
| --- | --- | --- |
| Steady invocation overhead | Оценить цену LMU для полезного вызова | Тот же workload/contract, static baseline и installed LMU, одинаковые runtime/hardware |
| Publication/adoption time | Понять длительность отдельных фаз | Preparation, authority latency и useful probe не смешиваются |
| Обновление при retained A | Проверить непрерывность B и cost удержания A | Actual result, tail latency, generation identity, native ownership |
| Повторные обновления | Выявить накопление памяти/ресурсов и history exhaustion | Explicit finite limits, retained/debt counts, actual native witnesses |
| Refusal/recovery нагрузка | Убедиться, что ошибки не обходят budgets | Unknown, debt и originals сохраняются |
| Shutdown после churn | Проверить выход без потери custody | Original close report, current ownership, resource inventory |

Один короткий CI run не доказывает leak-free многомесячную эксплуатацию. RSS/heap нельзя трактовать без runtime/GC/allocator контекста. Дескрипторы, registrations и actual work owners проверяются отдельно от memory trend.

Параметры workload, повторения и критерии находятся в [validation plan](lmu-adoption-validation-plan.md). Production SLO не выводится из чужого fixture числа.

## 7. Сопровождение и triage

### LMU maintainer

Принимает reproduction по public contract и qualified profile; сохраняет исходную failure; исправляет core/optional adapter только если defect принадлежит LMU. Новая гарантия получает отдельный scope.

### Consumer owner

Владеет actual adapter, business state/effects, limits и эксплуатацией. Подтверждает, что package/head/profile в инциденте совпадают с заявленными. Не делегирует LMU проблему отсутствующей canonical authority.

### Upstream owners

GM, EF, Resources, tooling и artifact producer исправляют собственные механизмы. LMU передаёт минимальный bounded reproduction и продолжает независимые части своей программы.

### Что должно входить в handoff

Симптом, smallest useful scenario, exact versions, expected/observed facts, original report, retained owner, доступное recovery действие, что уже проверено и что не воспроизводилось. Ограничение инструмента или неопределённость результата описываются прямо.

## 8. Acceptance W4/W5/W6

- Каждая строка runbook соответствует реальному outcome/contract; rejected receipt и definite refused сохраняются раздельно.
- Никакое suggested action не удаляет unresolved work или подменяет original request.
- Fixture демонстрирует хотя бы один useful recovery и один честный incomplete outcome.
- Existing observations достаточны для локализации owner.
- Ошибки source/profile/authority/provider/native cleanup не сводятся в одну неразличимую строку.
- Цифры нагрузки сопровождаются exact environment, workload и raw observations.
- После update/debt/shutdown остаются правильные ownership facts.
- Доставленные инструкции не обещают новый runtime profile или production SLO.
