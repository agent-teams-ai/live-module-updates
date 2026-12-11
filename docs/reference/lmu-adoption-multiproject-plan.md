---
id: docs.reference.lmu-adoption-multiproject-plan
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: "План повторного использования LMU между независимыми проектами без дублирования authority, state, grants, resolver и lifetime."
related:
  - docs.reference.lmu-adoption-programme
  - docs.reference.lmu-adoption-dx-plan
  - docs.reference.lmu-adoption-validation-plan
---

# LMU adoption multiproject plan

## 1. Цель и граница

Этот документ детализирует W3 и W6 [programme](lmu-adoption-programme.md). Цель — одинаковый механизм управляемого обновления в разных проектах при независимых данных, зависимостях, релизах и эксплуатационных владельцах.

План не выбирает реальные продукты для интеграции. Runtime и Custody Keeper заморожены до «ГО»; GM/EF/plugins принадлежат другим implementation owners. Сначала доводится повторяемый installed-consumer путь в существующем fixture-first scope.

Основной контракт: [usage](../architecture/cooperative-operation-usage.md). Архитектурная база: [application foundation](../architecture/application-foundation.md) и [headless ownership](../architecture/headless-plugins-and-ui.md). Принятые contracts и профили конкретного потребителя имеют приоритет над этим предложением.

## 2. Что общее, а что локальное

| Область | Общий владелец/повторное использование | Локальная обязанность проекта |
| --- | --- | --- |
| Update operation | LMU: admission, retained context, preparation/publication coordination, reconciliation, retirement | Выбор activation domain, одной runtime session и явных limits |
| Capability semantics | Единый обычный контракт и при возможности одна бизнес-реализация | Поддерживаемые revisions, бизнес-ошибки и meaning операций |
| Dependency composition | Existing GM при его выборе | Конкретный coherent graph, accepted CMS/FMS, inputs и package identities |
| State/effect authority | Узкие ports; решение принадлежит реальному receiver | Canonical data/schema, grants/fences и условие допустимости записи |
| Routing/publication | UpdateAuthority contract и portable qualification kit | Тот же canonical head, conditional mutation и original receipts |
| Preparation/artifacts | Существующий loader/EF/native preparation owner | Реальные verification/evaluation, current trust и activation authorization |
| Lifetime | Existing Resources или другой квалифицированный native owner | Реальный cleanup flight, resources, debt и recovery |
| Tooling | Existing Engineering Foundation/FMS и Docs mechanisms | Свои build/check/lock/CI/admission; development-only граница |
| Presentation | Headless outcomes и существующие typed observations | CLI/HTTP/UI формы, prompts и полезные сообщения конкретного приложения |
| Fleet/release policy | Документированный порядок и ссылки на owning evidence | Собственный release owner и решение о pin/rollout |

LMU не становится общей базой пользователей, разрешений, plugin catalog или orchestration service. Aggregated report может показывать owning facts; он не получает право менять head или grants.

## 3. Правила против дублирования

### 3.1. Одна бизнес-реализация

Capability должна оставаться полезной при обычном статическом использовании, GM composition и выбранном динамическом envelope. Adapter преобразует границу, а не переписывает domain logic.

Пример: один Document/Format contract и одна бизнес-реализация, разные state/lifetime adapters Node и browser. Типы доменных результатов не копируются в несколько проектов под одинаковым названием.

### 3.2. Один owner каждой семантики

- Если GM строит graph, LMU не вычисляет его второй раз.
- Если Resources владеет native scope, рядом не появляется cleanup array с независимым решением «уже освобождено».
- Если authority владеет head, adapter не поддерживает второй mutable currentGeneration для удобства.
- Если receiver проверяет grants, LMU не вводит grant cache, способный разрешить эффект вопреки owner.
- Если package manager удерживает lock, не создаётся второй обязательный install manifest только ради LMU.
- Если продукт имеет observation/logging owner, LMU recipe передаёт ему существующие facts без нового глобального telemetry service.

### 3.3. Когда допускается общий adapter package

Начать с явного небольшого glue в actual consumer или reference. Перед extraction установить:

1. Два независимых consumer используют одинаковую семантику authority/state/lifetime, а не только похожие TypeScript interfaces.
2. Есть общий stable input/output contract и один понятный maintainer.
3. Extraction удаляет реально повторяющийся код.
4. Пакет не принимает продуктовые решения и не требует скрытых organization runtime dependencies.
5. Оба потребителя квалифицируются через public package boundary после extraction.
6. Изменение package не заставляет их синхронно выпускаться.

Если хотя бы один пункт не выполнен, сохранить локальный adapter и общий recipe. Отдельный npm package, starter generator или universal Host не являются обязательным результатом W3.

## 4. Выбор границ модулей

Live-update-first означает заранее понятные boundaries, state ownership и lifecycle. Он не требует runtime identity для каждой helper-функции.

| Элемент | Рекомендуемое обращение |
| --- | --- |
| Чистая внутренняя функция | Обычный TypeScript внутри owning module |
| Capability, которую нужно менять при живой работе | Явный typed contract и coherent replaceable closure |
| Кэш/данные конкретного поколения | Generation lifetime; disposal только при завершении его holders |
| Canonical business state | Стабильный state owner, заимствуемый поколениями |
| Socket/FD/DOM registration | Настоящий native owner; exact-instance disposal |
| Сам координатор LMU | Стабильный owner session; его upgrade — отдельная outer-owner операция |
| Бесконечный stream или произвольная detached task | Отдельный явный контракт; не считать автоматически covered конечным invoke |

Чем шире closure, тем больше preparation/retention cost; чем уже, тем больше межмодульных совместимостей. Выбор опирается на конкретную операцию и зависимые ресурсы. План не вводит один обязательный размер модуля для всех проектов.

## 5. Пять разных идентичностей

Их следует сохранять в существующих owning records, без нового обязательного manifest.

| Идентичность | Где уже должна жить | Что нельзя ей подменять |
| --- | --- | --- |
| Пакетные байты: producer, retention commit, path, SRI | dependency/lock + archive packet | Одно version string или moving main |
| Поддерживаемая среда: runtime/compiler/peers/platform | package engines, consumer profile, run evidence | Совпадение major Node или названия ОС |
| Семантический контракт: capability ID/revision/schema/workload | Capability owner и consumer acceptance | Digest GM plan или факт подписи артефакта |
| Выполнение: domain/session/generation/attempt/head/basis | Actual authority/runtime records | package version или пользовательское имя модуля |
| Доказательство: consumer source/lock/commands/run | PR и retained original report | Зелёный unrelated CI либо чужой fixture |

Private package version `0.1.0` не идентифицирует конкретную поставку без immutable archive/integrity. Producer source и retention commit различаются: архив сохранён после квалификации producer. Источник: [retained delivery](../../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md).

## 6. Независимые обновления проектов

### 6.1. Нормальная последовательность

1. Проект A фиксирует текущий квалифицированный pin и свой профиль.
2. Кандидат новой библиотеки рассматривается обычным dependency PR проекта A.
3. Проверяются actual installed bytes, declarations, authority laws и native scenarios A.
4. Применимые checks проходят на точном head; после разрешённого merge проверяется main A.
5. Проект B продолжает использовать прежний pin до собственного решения.
6. Общая библиотека хранит прежние immutable артефакты и объясняет совместимость; она не переписывает dependency lock B.

Это поддерживает постепенное внедрение и откат dependency change по обычному release process проекта. Возврат application-кода внутри живого runtime — другое действие.

### 6.2. Проверка W3 в disposable consumers

Сначала использовать existing isolated installs и независимые Node/Chromium references. Не переименовывать два runtime одного Host в две новые независимые integration.

Новое evidence добавлять только для отсутствующего observable path:

- один общий capability contract/implementation используется в двух consumer compositions;
- A меняет свою generation или dependency pin, B сохраняет свои inputs;
- B остаётся воспроизводим на прежнем accepted artifact;
- attempt/domain/authority A не становятся действительными в B;
- отказ совместимости не запускает candidate effects;
- поздний disposer A не удаляет ресурсы B или sibling;
- нет source aliases между consumer и producer;
- consumer-specific outcome и state owner не спрятаны в shared glue.

Library pin upgrade и application-generation update проверять как разные сценарии. В первом меняется установленный coordinator package по outer lifecycle. Во втором stable LMU owner заменяет свою capability closure.

## 7. Версионная совместимость между frontend/backend и проектами

Один атомарный head внутри domain не создаёт общей транзакции между приложениями, вкладками или серверами.

Для взаимодействующих компонентов:

1. Установить owner обменного contract и список реально поддерживаемых revisions.
2. Определить, может ли новый receiver обслужить прежнего caller в переходном окне.
3. Выбрать допустимый порядок expand → update consumers → contract, если данные и API позволяют такой путь.
4. Добавить positive old/new combinations и explicit unsupported refusal.
5. Проверить in-flight работу и persisted state отдельно от type compatibility.
6. Удалять старую revision только после подтверждённой consumer policy; LMU не обнаруживает все deployments автоматически.

Схемы и миграции принадлежат data owner. Ручная миграция может быть выбранным продуктовым процессом; этот план не создаёт автоматический universal migration engine. Совместимость данных нельзя вывести из успешного TypeScript compile.

Если для конкретного продукта требуется cross-host atomic rollout, он получает отдельный contract/profile. W3 не добавляет distributed control plane в LMU.

## 8. W6: support и maintenance policy

### Поддерживаемый набор

В начале implementation PR повторно прочитать current accepted profiles. На исходном checkpoint Node квалифицирован именно в версиях 24.22.3 и 26.12.1; native Electron/Linux имеет собственные embedded versions. Новый runtime target не включается одним расширением engines.

Документ support policy должен объяснять:

- какие exact inputs и package entries приняты;
- какие breaking changes требуют нового consumer qualification;
- как потребитель сообщает конкретный reproduction;
- кто поддерживает core, optional adapter, artifact producer и native Host;
- какие прежние артефакты сохраняются;
- как сообщается прекращение поддержки конкретного профиля;
- что считается исправлением реализации, изменением контракта и новой гарантией.

Не обещать произвольные сроки LTS, численное число поддерживаемых релизов или stable public SPI без соответствующего решения и способности это обслуживать. Публичный npm не требуется для понятной внутренней политики.

### Regression и dependency changes

- Core/API change: applicable compiler/contract/native/packed checks плюс новый meaningful reproducer дефекта.
- Optional peer change: обычный root остаётся usable без peer; adapter использует accepted identity.
- Runtime/tooling change: отдельный источник и actual runtime observation; не смешивать с DX-only PR.
- Documentation change: owning contract сохранён, executable examples не расходятся с instructions.
- Archive correction: новый immutable artifact с собственной evidence; старые bytes не заменяются.

При pin update сохранять current node-or-bun и organization rules через их owners. Не переносить development-time Foundation в application runtime и не изменять consumer ORM/storage ради удобства LMU.

## 9. Будущая integration card реального проекта

Это содержимое **существующего** consumer ADR/PR, а не новый registry:

| Поле | Что написать |
| --- | --- |
| Цель | Какая capability требует живой замены и какой полезный результат должен сохраняться |
| Владелец | Кто принимает activation/state/grant/lifetime решения |
| Профиль | Exact runtime/platform/workload и unsupported guarantees |
| Поставка | Actual package pin, lock, integrity, optional peers |
| Три порта | Ссылки на конкретный compatibility/preparation/authority код |
| State/effects | Где находится финальная проверка актуальной записи |
| Limits | Выбранные budgets и реакция на exhaustion |
| Recovery | Доступные original receipts, uncertainty и native debt |
| Evidence | Actual installed integration, laws, полезные/native adverse scenarios |
| Rollout | Consumer-owned порядок, stop/rollback conditions и resulting-main checks |

Если отсутствует настоящая authority или lifetime owner, карточка фиксирует конкретную недостающую обязанность. Она не заполняется заглушкой ради «подключили LMU».

## 10. Критерии отсутствия дублирования

Ревью W3/W6 должно ответить:

- Есть ли ровно один owner каждого защищённого изменения?
- Не появились ли вторые data/grants/resolver/lifetime stores?
- Один ли источник public capability contract и useful business behavior?
- Может ли external ordinary consumer обойтись без organization-specific runtime graph?
- Может ли каждый проект удерживать свой accepted pin?
- Различены ли library upgrade и live application generation?
- Подтверждено ли повторение семантики перед extraction adapter package?
- Можно ли убрать proposed helper и выполнить путь существующими механизмами без ухудшения ясности?

Отрицательный ответ исправляется в owning layer. Он не становится автоматическим поручением LMU реализовать чужую capability.
