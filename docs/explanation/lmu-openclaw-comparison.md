---
id: docs.explanation.lmu-openclaw-comparison
type: explanation
status: proposed
owner: live-module-updates/maintainers
summary: "Объективное сравнение LMU и OpenClaw по закреплённым исходникам: реальные live-reload механизмы, DX, ownership, преимущества и ограничения доказательств."
related:
  - docs.reference.lmu-adoption-programme
  - docs.reference.lmu-adoption-dx-plan
  - docs.reference.lmu-adoption-review-record
---

# LMU and OpenClaw comparison

Обновление навигации, **2026-12-12**: W1 и W4 доставлены в
[adoption programme](../reference/lmu-adoption-programme.md#execution-ledger--2026-12-11).
Текущая частная поставка и её installed-reader evidence принадлежат
[scale ledger](../reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger).
Закреплённые источники сравнения ниже сохраняют исходный срез 2026-12-11;
[независимый human trial #46](https://github.com/agent-teams-ai/live-module-updates/issues/46) остаётся отдельным acceptance.

## 1. Ответ на вопрос «кто лучше»

**У LMU уже содержательный движок живого обновления. Его основные сильные свойства не уникальны относительно актуального OpenClaw.** OpenClaw тоже поддерживает удержание начатой работы, условное перекрытие поколений, публикацию нового runtime, раздельный committed result, настоящую cleanup ownership и восстановление.

Подтверждённое преимущество OpenClaw — связный путь автора и оператора внутри готового Gateway-продукта. Подтверждённое преимущество LMU для нашей задачи — самостоятельный переносимый контракт update operation и квалификации собственного Host, который можно использовать без принятия OpenClaw application architecture.

Общий вывод «LMU мощнее/безопаснее/надёжнее OpenClaw» по этому исследованию не доказан. Обратное утверждение о корректности ядра LMU также не следует из большей продуктовой поверхности OpenClaw.

Для множества независимых собственных приложений LMU соответствует требуемой роли библиотеки. Выполненный [adoption programme](../reference/lmu-adoption-programme.md) связал first-use, owner recipes, diagnostics, compatibility и independently installed consumers; его bounded evidence не заменяет человеческую проверку удобства.

## 2. Что именно сравнивалось

Пользовательское «OpenClow» интерпретировано как **OpenClaw, openclaw/openclaw**. Официальность проверена через публичный original repository и homepage openclaw.ai. Другие проекты с похожим названием в сравнение не включались.

| Объект | Закреплённый источник |
| --- | --- |
| LMU | [main 9fe378faf3f6f8dbc349b77812960107d4405714](https://github.com/agent-teams-ai/live-module-updates/commit/9fe378faf3f6f8dbc349b77812960107d4405714) |
| OpenClaw main | [3da5e7b6e085cefbe278953b7dc98fad383cb061](https://github.com/openclaw/openclaw/commit/3da5e7b6e085cefbe278953b7dc98fad383cb061) |
| OpenClaw latest stable при проверке 2026-12-11 | [v2026.12.8](https://github.com/openclaw/openclaw/releases/tag/v2026.12.8), опубликован 2026-12-10 21:49:18 UTC |
| Stable source | [d62c5728597f6dd708ac856b25befb3f62b1fca1](https://github.com/openclaw/openclaw/commit/d62c5728597f6dd708ac856b25befb3f62b1fca1) |

В stable и main сравнением полученного текста установлено совпадение девяти ключевых файлов: server-plugin-reload, cleanup, lifecycle, recovery, resources.test-support, retention.test, plugin-replacement-operation, plugins-update-command и plugins-local-state. Поэтому основные replacement механизмы ниже подтверждены уже в source stable. Остальные DX/config/authority подробности закреплены на проверенном main.

**OpenClaw не запускался; его release binaries и CI на этих SHA не квалифицировались этим исследованием.** Прочитанный тест — свидетельство намерения и реализации проверки, не наш выполненный PASS. Для LMU есть ранее исполненная native campaign, но новый сравнительный benchmark не проводился.

## 3. Сопоставление механизмов

| Вопрос | LMU | OpenClaw | Обоснованный вывод |
| --- | --- | --- | --- |
| Единица замены | Typed capability/полная closure в выбранном activation domain | Plugin runtime/registrations и surfaces внутри Gateway | Разные продуктовые границы |
| Held A и новые B | Public generation-bound invocation и retained context | Conditional generationOverlap у old и new, с проверкой ресурсов | Существенный parity по наличию механизма |
| Совместимость | Host semantic/schema preflight плюс live authority/effect checks | Manifest/config/runtime selection, проверка ресурсов и current authority | Нельзя вывести абсолютного победителя без общего workload |
| Публикация | Portable UpdateAuthority: same canonical head, expected head/basis, original receipt | Synchronous runtime registry/metadata/services/capabilities publication, committed fact | LMU формализует контракт чужого Host; это не доказательство общей большей атомарности |
| Потерянный ответ | Exact original request, unknown, lookup/reconcile, immutable receipt | operationId/generation/committed, uncertain dispatch, запрет local replay после принятой mutation | У обеих есть uncertainty safeguards; generic portable equivalent всего LMU contract не установлен |
| Права на эффекты | Generation lease не заменяет current receiver grants/fences | В проверенных Gateway paths сохраняются caller/scopes и проверяется current authority; overlap не отменяет credentials/approvals/effect authorization | Нельзя говорить, что OpenClaw не имеет fencing/authority |
| Очистка | Original native flight, debt, holds, current ownershipReleased | Retained turns/calls, original stop/retirement owner, recovery/degraded facts | Наличие настоящих механизмов у обеих |
| Поставка пакета | LMU получает подготовленный кандидат; loader/artifact owner отдельно | Install/update/reload представлены продуктовыми командами с разными semantics | Сравнивать каждый путь отдельно |
| Config UX | Приложение строит его над existing facts | Ready/deferred/applied revision и hot/restart/noop paths в Gateway | OpenClaw имеет более готовый продуктовый путь |
| Независимое приложение | Root/resources/testing portable boundaries, свои state/authority | Исследованный replacement path связан с Gateway/services/plugin registry | LMU лучше соответствует роли встраиваемой библиотеки |
| Runtime support | Конкретные qualified Node/Chromium/native profiles | Собственные application/runtime profiles | Чужая широкая документация не квалифицирует LMU target и наоборот |
| Производительность/production reliability | Нужны workload/long-run measurements | В этом исследовании не измерялись | Победитель не установлен |

LMU sources: [usage](../architecture/cooperative-operation-usage.md), [UpdateAuthority](../../src/features/update-operation/application/ports/authority.ts), [models](../../src/features/update-operation/application/models.ts), [public test contract](../../src/features/update-operation/testing/authority-contract.ts), [package entries](../../package.json).

## 4. Важная проверка: overlap уже есть в OpenClaw stable

Stable [manifest](https://github.com/openclaw/openclaw/blob/d62c5728597f6dd708ac856b25befb3f62b1fca1/docs/plugins/manifest.md#L216-L243) описывает opt-in `generationOverlap: true` у обоих поколений. Одного флага нового кандидата недостаточно, чтобы задним числом разрешить overlap уже работающей старой реализации.

Owning [canOverlap](https://github.com/openclaw/openclaw/blob/d62c5728597f6dd708ac856b25befb3f62b1fca1/src/gateway/server-plugin-reload-cleanup.ts#L437-L486) проверяет actual loaded registrations. Изменяемые channel/embedding/decision/transcript/nodeHost/discovery surfaces и требуемый restart сервиса ограничивают этот путь; serialized replacement остаётся нормальным режимом для exclusive owners.

В [source теста](https://github.com/openclaw/openclaw/blob/d62c5728597f6dd708ac856b25befb3f62b1fca1/src/gateway/server-plugin-reload.resources.test-support.ts#L45-L114) B публикуется до отпускания A; новый вызов видит generation 2, исходный возвращает generation 1 с работающим сервисом, stop A происходит после retirement.

Следовательно, сравнение «у нас A/B overlap, у них только restart» было бы фактически неверным. Наша архитектурная ценность заключается в переносимости и явном контракте применения этого механизма к своему Host, а не в отсутствии аналога у OpenClaw.

## 5. Публикация, uncertainty и authority

OpenClaw [reload owner](https://github.com/openclaw/openclaw/blob/d62c5728597f6dd708ac856b25befb3f62b1fca1/src/gateway/server-plugin-reload.ts#L238-L482) публикует runtime generation и фиксирует committed. [Lifecycle](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/plugins/lifecycle.ts) переносит operation/generation/error facts.

[Admission retry](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/shared/plugin-lifecycle-admission.ts) ограничен явной непринятой mutation. [Local owner dispatch](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/cli/local-state-owner.ts#L324-L367) различает OUTCOME_UNKNOWN и отказ; после потенциально принятого эффекта не выполняет local fallback.

[In-process authority](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/gateway/server-plugin-in-process-authority.ts) и [dispatcher tests](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/gateway/server-plugin-rpc-authority.test.ts#L145-L355) проверяют caller ownership, scopes, expired lease и cancellation через await.

LMU задаёт explicit portable contract: original request с полным payload, conditional same-head publication, immutable terminal receipt и lookup, который не считает отсутствие результата отказом. Потребитель должен правильно реализовать этот contract; passing library CI не реализует его authority автоматически.

Не обнаруженный универсальный OpenClaw contract для произвольного стороннего Host — ограниченное наблюдение по исследованным paths. Оно не доказывает отсутствие receipts/reconciliation в других частях большой системы. Синхронная runtime publication ни в одном проекте не создаёт транзакцию всех business data/effects.

## 6. Cleanup и recovery

OpenClaw [recovery source](https://github.com/openclaw/openclaw/blob/d62c5728597f6dd708ac856b25befb3f62b1fca1/src/gateway/server-plugin-reload-recovery.ts) сохраняет прежние captured code inputs для восстановления, а cleanup owner удерживает actual calls/turns и native stop obligations. Таймаут не является доказательством физического завершения. Best-effort warnings продуктового UX нельзя трактовать как отсутствие ownership-механизма внутри.

LMU явно разделяет original terminal report, current holds, cleanup debt и current ownershipReleased; отдельные native references проверяют эти обязанности. Его преимущества здесь — переносимая модель наблюдения и доступная квалификация consumer owner. Это не доказательство, что arbitrary LMU application cleanup надёжнее работающего OpenClaw.

В обоих случаях shared persistent data должна оставаться совместимой. Возврат старого кода не отменяет уже принятые внешние эффекты.

## 7. Нельзя смешивать package update и runtime reload

В закреплённом OpenClaw source:

| Путь | Наблюдаемая semantics |
| --- | --- |
| Install/reinstall | Может обращаться к running Gateway через owning RPC; persisted install и runtime application различаются |
| Explicit runtime reload | Заменяет captured external code/registrations; overlap или serialized путь выбирается по контракту |
| `plugins update` | Требует exclusive offline owner; сохраняет package changes для следующего Gateway start |
| Bundled/host-owned code | Может требовать rebuild/restart; external reload не заменяет произвольный host code |

Owning evidence: [stable update command](https://github.com/openclaw/openclaw/blob/d62c5728597f6dd708ac856b25befb3f62b1fca1/src/cli/plugins-update-command.ts#L187-L218), [local-state owner selection](https://github.com/openclaw/openclaw/blob/d62c5728597f6dd708ac856b25befb3f62b1fca1/src/cli/plugins-local-state.ts), [install command](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/cli/plugins-install-command.ts#L124-L218).

Общие поисковые snippets и обзорная manage-plugins страница описывали updates шире. Для этого вывода приоритет отдан конкретной command implementation и её актуальной специализированной документации.

LMU itself не является package installer. Его signed EF join и preparation contracts позволяют строить правильный update pipeline, но сравнение не приписывает LMU готовый более функциональный npm updater.

## 8. Где OpenClaw предлагает более готовый DX

### Авторский путь

Есть последовательность init/build/validate/lint/pack, generated scaffolds, проверка согласованности manifest/entry, machine-readable output, build --check и digest/activation request у packed artifact. Это подтверждённая продуктовая поверхность. [Authoring source docs](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/docs/cli/plugins/authoring.md)

W1 уже доставил [первый полезный installed live update](../tutorials/first-live-update.md) с обычным LMU consumer. Его границы и результаты записаны в owning ledger; он не создаёт копию всех OpenClaw authoring commands или EF packaging.

### Диагностика

Static inspect, CLI runtime import и running Gateway observations различаются; doctor и live health не подменяют друг друга. Пользователь может понять, установлены ли файлы, зарегистрировался ли модуль и работает ли нужный процесс. [Inspect/diagnose](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/docs/cli/plugins/inspect-and-diagnose.md), [inspect owner](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/cli/plugins-inspect-command.ts)

W4 связал существующие LMU facts с [public-fact runbooks](../architecture/cooperative-operation-usage.md#diagnosing-and-recovering-an-operation) для диагностики и действий владельца Host.

### Конфигурация

Saved configuration и applied runtime revision различаются. Hot/restart/noop choices и deferred application объясняются оператору. [Config reload docs](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/docs/gateway/configuration/hot-reload.md), [owning planner](https://github.com/openclaw/openclaw/blob/3da5e7b6e085cefbe278953b7dc98fad383cb061/src/gateway/config-reload-plan.ts#L616-L745)

LMU applications следует сохранять такое же различение подготовлено/опубликовано/полезно/освобождено в своих интерфейсах. Это принцип UX, не новый global control plane.

Широкий DX сам по себе не гарантирует стабильность API: authoring documentation OpenClaw прямо называет Plugin APIs experimental. У LMU частная поставка также не обещает произвольный stable public SPI.

## 9. Что переносим в наш план

| Урок | Work package | Конкретное применение |
| --- | --- | --- |
| Понятная последовательность до первого результата | W0/W1 | Один installed A → B путь и короткая профильная навигация |
| Связь артефакта с реальным применением | W1/W6 | Exact archive/lock → actual consumer → publication/adoption facts |
| Разделённые диагностические факты | W4 | Existing inspect/receipt/ownership observations и owner-specific action |
| Явные условия overlap | W2/W3 | Capability/state/lifetime recipe; exclusive resources не маскируются generic API |
| Explain before action | W0/W4 | Предусловия, limits и expected result без обещания несуществующего universal dry-run |
| Восстановление сохраняет исходный результат | W4/W5 | Unknown и cleanup recipes; repeated-update cases не стирают debt |
| Удобство для агента | W7 | Fresh-context выполнение опубликованного маршрута и исправление конкретной friction |

Не переносим автоматически Gateway, plugin registry, permission store, updater, whole-product configuration или scaffold ecosystem. Их обязанности уже имеют владельцев в нашей архитектуре.

## 10. Какой выбор обоснован для разных задач

| Задача | Предпочтение по исследованным данным |
| --- | --- |
| Быстро написать plugin именно для OpenClaw | OpenClaw: готовый author/operator workflow и конкретный Host |
| Встроить update mechanism в независимое приложение с собственным state/auth/graph | LMU: подходящий public portable contract и qualification surface |
| Получить готовую product management UX без собственного Host glue | OpenClaw имеет больше готовой поверхности; LMU требует consumer integration |
| Сохранить A и обслуживать B при допустимом overlap | Обе системы имеют механизм; сравнивать конкретные resource/state contracts |
| Выбрать более быстрый/надёжный engine для одинаковой нагрузки | Данных пока недостаточно; нужен отдельный общий эксперимент |
| Подтвердить поддержку любого нового продукта/OS/workload | Ни source similarity, ни это исследование такой поддержки не дают |

Обоснованный engineering verdict: **сохранять LMU как самостоятельную основу нашей архитектуры и улучшать его путь внедрения.** Подтверждённого основания переписывать ядро ради parity с OpenClaw не найдено. Также не найдено основания рекламировать LMU как безусловно превосходящую OpenClaw систему.

## 11. Ограничения и обновление сравнения

- Это source/docs study выбранных paths, не полный аудит OpenClaw.
- Проверенный stable source не заменяет execution release binary.
- Ни throughput, latency, crash frequency, эксплуатационная статистика, ни human time-to-success не сравнивались.
- Число stars, LOC и features не использовалось как оценка корректности.
- У LMU qualified fixture не подменяет реальную consumer adoption.
- Изменения upstream после указанных commits требуют нового source comparison.
- Пересматривать вывод следует при изменении owning mechanisms или появлении comparable executed evidence, а не по новому маркетинговому описанию.
