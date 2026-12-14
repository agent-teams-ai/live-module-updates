---
id: docs.reference.lmu-pre-adoption-foundation-implementation-plan
type: reference
status: active
owner: live-module-updates/maintainers
summary: Completed private and PostgreSQL baselines with active browser durable authority and shared recovery delivery.
---

# LMU pre-adoption foundation implementation plan

## Цель и поручение владельца

Подготовить LMU к широкому использованию независимыми авторами модулей: согласованные публичные контракты, понятный authoring path, длительная эксплуатация без неограниченной истории и проверяемое поведение при обновлении. Владелец 12 декабря 2026 явно разрешил **breaking changes до внедрения** и поручил план → реализацию → E2E → несколько независимых review → исправления → штатный merge.

Selected source implementation и private0.3 delivery реализованы и квалифицированы. [PR #69](https://github.com/agent-teams-ai/live-module-updates/pull/69) merged source `90b43f060f8c1d6ff92947577202f9eb2db27771`; [PR #70](https://github.com/agent-teams-ai/live-module-updates/pull/70) retained его original archive в main `06c1a44ca36638a49e327188693ef32bf227f4bf`. Оба resulting-main набора прошли; внешний reader на merged retention выполнил установку и полезное обновление на обоих runtime. Точные receipts ниже. Интеграция заключительного evidence/docs cleanup отражается в его GitHub PR и required Actions checks; документ не подменяет эти проверки. Public npm release и product admission не заявляются.

Исходный base: `a9ec4a45584c2c491d29ae40a3f2a74ed057745d`.
Implementation branch: `feat/lmu-foundation-before-adoption` (merged).

**Active successor:** section 15 owns the browser durable-authority assignment. Section 14 retains the completed PostgreSQL Host and coherent-graph evidence without changing its qualified scope.

## 1. Scope и владельцы

**IN:** ordinary LMU operation/API; его documented optional/testing exports; existing LMU-local in-process и native PostgreSQL TEST owners; installed consumer pipeline; meaningful authoring examples; support policy и подготовка штатной внешней поставки.

**OUT:** Runtime/Custody Keeper development, включая новые dependent TEST/integration — пауза до отдельного «ГО» сохраняется; GM/EF/plugins implementation; изменения реальных проектов; новый registry/resolver/grants store; universal Host; перенос JS stack; fleet-wide atomic rollout; hostile-code isolation; произвольный renderer; бессрочный audit/exact replay.

H2 из исследования истории в этом PR называется **HIST-2**, чтобы не смешивать его с прежним H2 agent-handoff/Runtime programme. Это разные задачи и owners.

Исторические archives, callers, accepted ADR bytes и sealed evidence неизменны. При выбранном breaking change меняются актуальные source consumers и явная support/qualification policy; старые артефакты не переписываются и красная проверка не просто удаляется.

## 2. Что уже есть и чего не нужно делать повторно

- Одна reusable cooperative operation с authority, compatibility и preparation ports, actual invocation custody, original receipts/reconciliation и cleanup.
- Ordinary installed consumer route, private 0.1/0.2 archives, immutable historical TS caller, десять variance rejection cases, native source/packed checks.
- Настройки поколений, readiness, scoped stream, retained-state evolution, saturation, lost acknowledgement и cleanup debt уже имеют meaningful examples.
- Existing native E2 renewal действительно joins admitted work/authority flights/native ownership и восстанавливает тот же canonical head. Он **не** сбрасывает durable lifetime history/acquisition caps.
- Нет необходимости создавать ещё один демонстрационный Host или общий framework для каждой строки плана.

Исследовательская лаборатория на точном base source прошла 14/14 на Node24.22.3/TS7.0.2; один case намеренно обнаруживает unsafe narrowed-basis policy. Это источник discriminators, **не** installed/HIST-2/native durability qualification этого PR. Её research scaffold целиком в repository не переносится.

## 3. Сначала breaking-change audit, затем stable baseline

Разрешение ломать сейчас используется для устранения доказанных проблем. Оно не требует косметически менять все names/types.

Для каждого candidate break фиксируются:
1. конкретный неверный/неудобный контракт;
2. старое и выбранное новое поведение;
3. текущие source consumers и qualified profiles;
4. minimum migration либо definite unsupported-profile response;
5. positive useful scenario и точный rejecting control;
6. причина, почему existing seam недостаточен;
7. LOC и риск, без общего «future proof» framework.

### Selected decision inventory

| Область | Выбранное решение | Контракт и критерий проверки |
| --- | --- | --- |
| `InvocationRefusal` и actual outcome reasons | **Выбрано и закодировано:** alias включает `authority-unavailable`; plain arm исключает эту причину, authority arm сохраняет required `cause` | Fresh-only installed positive consumer; negative missing-cause assignment действует также для retained 0.1; historical caller неизменен |
| Closed semantic outcome unions | Сохранить полезную типовую проверку и явно определить breaking evolution | Не превращать все причины в произвольный string ради свободного minor |
| Host-implemented ports | Изменять, если доказана лишняя обязанность/двойное владение; не добавлять required callback «на будущее» | Старый implementer не должен незаметно игнорировать новую обязательную semantics |
| `AuthorityLawName` | **Оставить нынешний closed contract** в этом инкременте; broad diagnostic opening не исправляет доказанный дефект core | Новые semantic obligations/testing cases рассматриваются отдельно; вечный census восьми laws не обещается |
| Identity/era fields | Existing opaque owner bindings сначала | Новый core field только если actual history contract невозможно выразить корректно; не добавлять автоматически в PublicationRequest |
| Result ownership | Owned data и existing scoped work shapes | Generic lease registry не нужен без реального escaped-resource use case |
| Cancellation/deadline | Capability/adapter-owned request; actual settlement сохраняется | Timeout observer не становится release/withdrawal proof |
| Core/runtime support | **Сохранить exact Node pins и accepted ADR-0007.** Более широкий consumer engine range — отдельная будущая квалификация | Producer reproducibility и runtime support различаются; текущий PR не выдумывает доказательств для непроверенных Node versions |

После audit выбран **private 0.3.0**: существующий 0.x version policy требует minor bump для pre-adoption breaking correction. В owning usage guide есть migration/change log; прежний private0.2 не объявляется вечным stable SPI. Полнота `InvocationRefusal` может потребовать обновить exhaustive type caller; это намеренная pre-adoption correction, даже при неизменном runtime. Новая схема history касается opt-in TEST Host profile, а не автоматической новой обязанности ordinary Host.

## 4. Публичный контракт, который закрепляем

### 4.1. API roles и SemVer

- Caller-facing facade и Host-implemented ports проверяются отдельно.
- Новый required callback/input и новый member documented closed union — реальная breaking change.
- Optional field безопасен только если отсутствие сохраняет поведение, а новые значения не навязывают старому implementer необъявленную obligation. Нужны explicit support/revision или refusal до effect.
- Original firstPublication/completion/cleanup, definite refusal vs unknown, initial owner transfer и generation-bound descendants — семантика API, даже если TS signatures не поменялись.
- Compiler/runtime profile changes оформляются явно. Version label не заменяет immutable artifact identity.
- Ordinary root не получает organization-specific runtime dependencies.

### 4.2. Три разные identity

LMU package version определяет library API; capability id/revision определяет смысл операций; artifact/config/generation binding определяет конкретный код и configuration. Совпадающая TS shape не доказывает семантическую совместимость.

Генерация, physical acquisition, owner epoch, domain incarnation и history era не взаимозаменяемы. Same-head renewal не переименовывает logical generation.

### 4.3. Args/results, state, effects

- Owned DTO остаётся полезным после retirement; borrowed/escaped resource требует собственного явного owner contract.
- Mutable input после await не считается snapshot; capability фиксирует только нужные ей данные.
- Один canonical state owner; compatible views покрывают все ещё разрешённые accesses retained generations.
- Publication basis содержит действительные prerequisites подготовки. Current-view port может не зависеть от обычной data revision; prepared data cache зависит.
- Schema/grants/current authorization не удаляются из условий ради throughput.
- Update attempt ID и business idempotency key различаются. Failed provider может уже выполнить effect.
- Retained A не получает устаревшее право записи автоматически.

### 4.4. Late mutation profiles

Current-generation-only остаётся честной policy existing example. Если consumer обещает завершение старого intent после switch, это определяет actual effect receiver по current grants/revision/payload/idempotency. Альтернатива drain mutations требует seal **новой** mutation admission → join принятой работы → conditional publication against same fence; наблюдения «pending writes сейчас 0» недостаточно.

Новый permit/grants/receipt store в LMU не появляется.

## 5. Полезные authoring scenarios

Один новый focused workload в existing current-artifact packed pipeline; новые native owners не копируются из research lab. Используются existing fileOwner/observeNativeFile и actual authority helpers.

| Family | Новое доказательство / reuse | Oracle |
| --- | --- | --- |
| Semantic units | Новый маленький useful provider | UTF-8 bytes на multilingual input; incompatible revision refused before preparation; deliberately wrong implementation fails independent useful oracle |
| Owned result / input snapshot | Новый focused case | DTO полезен после A retirement; closure над retired native resource не получает implicit lease; selected snapshot сохраняет нужные данные через await |
| Mixed domains | Добавить call-chain illustration | X/A continuation остаётся A, fresh Y после Y→B использует B; полезный результат, независимый cleanup |
| Current-view preparation | Явная TEST policy в existing authority | Ordinary edit во время prepare разрешён только для current-view port; B читает fresh value; schema/grant edits still refuse |
| Wrong narrowed basis | Negative control рядом с предыдущим | Cached old data + omitted data revision даёт stale result, который handwritten oracle обнаруживает |
| Lost business result | Receiver-owned in-process effect example | Effect committed до throw; same business key/payload на B возвращает прежний receipt без второго effect; mismatch denied; new key is new command |
| Config/readiness | Reuse existing | Immutable old/new config, held readiness, ABA, late preview, invalid→repair |
| Scoped stream/cancel | Reuse existing | Actual pull/finalizer lifetime, bounded work, cancellation request отдельно от physical stop |
| Retained state | Reuse existing | A→B→C сохраняет разрешённые accesses; incompatible removal refused |
| History/capacity/recovery | Reuse, добавлять только реально отсутствующий discriminator | Replay до capacity refusal, unknown и native cleanup остаются truthful |

Никаких 500 no-op providers ради красивого числа. Independent domain count, catalog provider count, coherent closure size, active work и history per coordinator — разные dimensions.

## 6. HIST-2: ограниченная долговечная история

### 6.1. Selected profile

HIST-2 v1 использует **quiescent transition** без переноса unresolved custody между eras. Короткий TTL 1 ms и небольшие quota values в accelerated cases — параметры тестирования, не рекомендуемые production defaults. Если promised replay window ещё открыт при исчерпанном cap, fresh admission получает backpressure до eligible cutoff/delete; early eviction и непрерывная доступность этого domain не обещаются. Owner-scoped factory используется для нового original; retry сохраняет уже созданный полный request, а не пересоздаёт его в текущей era. Реализуется у existing canonical authority/Host owner в LMU-local reference; root не получает собственный database/supervisor.

Комбинация HIST-2 с `processCohort` явно отклоняется при разборе конфигурации до startup; новый внешний supervisor/custody handoff не внедряется. Existing finite process-cohort сохраняет собственную отдельную квалификацию. Поддерживаемые здесь ordinary/signed direct TEST профили не получают обещание доказуемого disposal после произвольного process crash.

Результат native TEST reference не называется production PostgreSQL adapter. Новый общий runtime package не создаётся без actual duplication и ownership evidence.

### 6.2. Owner state

Current incarnation, owner fence, active era, monotonic minimum replay era, admission phase, canonical head/basis, original bindings/outcomes, closed-era metadata и count/bytes/control budgets. Existing bounded reader limits сохраняются: catalogue 24, management window 32, current-era/native acquisition view 64. Общий maxRecords не заменяет эти per-kind caps; admission отказывает до записи нового original/начала acquisition. Старые disposed acquisition rows остаются charged до purge, хотя они больше не входят в active/native inventory; любая non-disposed debt остаётся видимой. У существующего owner один источник истины; checkpoint не дублирует mutable head и не сериализует JS promises/native handles.

Current lifetime intent/install/acquisition tables нельзя просто очистить: они сегодня обеспечивают generation anti-reuse. Перед purge новый contract обязан сохранить anti-ABA через scoped owner-issued identities/incarnation/fence.

Installed catalogue не является history: действующая cold installation может быть установлена в E и использована позже. Current source/reconstruction сохраняются отдельно. Факт уже использованной generation остаётся у installation/identity owner; purge intents не возвращает право её повторной публикации. Same-head bootstrap сохраняет logical generation, но получает новый physical acquisition ID. Подтверждённый disposal позволяет снять `active_acquisition_id` только вместе с сохранением reconstruction facts; FK не обходится.

### 6.3. Admission/replay order

1. Validate incarnation/envelope.
2. Old era ниже cutoff → Host-level expired, без effects/acquisition.
3. Future era → definite refusal.
4. Retained original → exact replay/join либо payload mismatch.
5. Missing original in sealed/closed era → era-closed.
6. Только current OPEN era допускает fresh request после current policy/budget checks.
7. Original identity закрепляется actual owner до защищённого effect.

Current LMU ReceiptLookup не получает скрытый expired variant. Пока coordinator имеет право на original lookup, receipt нельзя purge. Missing/timeout/storage unavailable остаётся unknown, пока original может завершиться.

### 6.4. Final-effect fence

Admission check недостаточен. Перед новым protected publication/acquisition effect actual owner атомарно проверяет incarnation, era и исходный admitted disposition. Late E command после E→E+1 не создаёт effect даже при прежних head/owner epoch.

Known retained original в promised window возвращается без повторного effect gate и не переписывается. Admitted work может завершаться в DRAINING до cutoff. Same-head bootstrap имеет своё current acquisition binding, не проверку «generation родилась в current era».

### 6.5. Два durable commit

- **Seal commit:** original rollover identity + закрытие fresh admission E, до необратимого drain/close. Seal не меняет old publication basis так, чтобы прежняя admitted operation не могла закончиться в DRAINING; era/basis меняется на final rollover commit. Retention cutoff — отдельное, более позднее прекращение replay eligibility.
- Existing drain/finalization joins actual work/preparation/publication/authority/native obligations.
- **Rollover commit:** E+1 + canonical reconstruction facts после quiescence.
- Successor remains closed until actual readiness and one-admitter ownership confirmed.

Crash до первого commit: E OPEN, transition effects ещё не начаты. Между commits: sealed E и тот же original. После второго: Host остаётся RECONSTRUCTING(E+1); durable current era сама по себе не доказывает runtime readiness. Unknown commit outcome reconciles original, не создаёт новый rollover. Failed reconstruction не увеличивает era на каждый retry и не теряет custody debt.

Existing Host close ordering проверяется отдельно: нельзя просто добавить SQL call после authority.close.

### 6.6. Budgets и purge

Bound одновременно receipt count, bytes, retained eras и ordinary/control admission. TTL без count/bytes caps не ограничивает storage. Replay horizon первого профиля отсчитывается после terminal era closure.

При admission резервируется bounded terminal receipt/cleanup growth, а не только уже сериализованный request: завершение принятого original не должно зависеть от случайно оставшихся bytes. Метрика — явно выбранные logical serialized bytes/reservations, не размер PostgreSQL data directory/WAL/indexes.

Если cap достигнут до конца promised retention, применяем backpressure, не early eviction. Cutoff фиксируется до удаления details либо одной atomic transaction. Delete-pending records остаются charged до подтверждённого удаления.

Audit retention и executable replay различаются. ESM evaluation/cache, process/native resources и history имеют разные budgets. Ограниченный owner working set не доказывает общий RSS/WAL/backup bound.

### 6.7. Recovery reserve

Ordinary requests не занимают reserved control slots; original reconcile не пишет новую durable command на каждый poll; repeat joins original. Actual execution lane должна оставаться доступной у native owner. Finalization seals новые observers/recovery calls, затем joins already admitted calls.

Unknown/cleanup debt не исчезают от deadline. Зависший domain не блокирует independent sibling, пока их реальные shared budgets позволяют работать.

### 6.8. Acceptance journeys

- Held A, B committed, actual pending authority flight/native close; rollover не раньше quiescence.
- Original replay/mismatch, late old effect after cutoff при прежнем head, generation anti-ABA.
- Capacity saturation и control reserve; deletion debt charged; no early expiry.
- Lost seal/rollover reply; два concurrent rollover; crash до/между/после commits; reconstruction retry.
- Late-settled original получает обещанное replay window.
- 20 sequential native same-head eras с useful work после каждого reconstruction и independent sibling: bounded active inventory и реально удалённая eligible history, без hidden old handles.
- Restore admission contract: selected TEST profile **не обнаруживает rollback старого backup самостоятельно и не поддерживает in-place restore автоматически**. Startup требует выданной внешним owner актуальной incarnation; policy mismatch/finite→HIST conversion отказываются до epoch/effects. Проверка таких отказов не объявляется доказательством обнаружения rollback. Production restore/fencing procedure принадлежит actual outer owner и отдельно квалифицируется.
- Era не изображает освобождение ESM: existing native renewal boundary проверяется отдельно.

## 7. Compatibility qualification после selected changes

1. Сопоставить support promises с current frozen TS caller, rolling variance cases и semantic/native assertions.
2. Existing frozen packet не копировать и не исправлять задним числом.
3. Если выбран break, определить current cohort/migration/unsupported result; historical artifact продолжает проходить свой исторический contract.
4. При необходимости закрепить missing role-sensitive variance/exhaustiveness input через existing harness.
5. Создать один реально emitted ESM caller baseline для выбранной stable line; фиксировать compiler/config/source/bytes/hash и исполнять без recompilation.
6. Не выдавать сегодняшнюю компиляцию старого TS за исторический emitted JS. Retained current reader packet содержит TS callers, а не такой emitted baseline.
7. Existing clean install/public declarations/precise negative diagnostics/useful output проверяются на candidate artifact.
8. CommonJS, каждый bundler, все historical Node/TS tuples и browser distribution автоматически не обещаются.

## 8. DX и documentation

Автор модуля видит capability contract, implementation/config и useful acceptance. Host integrator один раз реализует authority/state/effects/native ownership и lifecycle. Release owner хранит immutable inputs/support profile.

Навигация: module author → add domain → implement Host. Один existing docs map/agent reference, scenario → command → owner → exact scope. Не новый mutable ledger или CMS/FMS copy.

Два независимо построенных representative TEST consumers могут доказать shared adapter semantics; production integration для этого не требуется. Не создаём два одинаковых demo ради formal extraction.

Этот maintained reference создан через installed Docs Protocol 0.6.2 в existing native CI. Actual find/new dry-run: source `9c776327b2a8568caa037f12397ab687ffb9535b`, run `48999497068`, job `150712630312`; reviewed plan digest `sha256:1d3a1bd32ce90d9ca61a27adbdf9175c4518c97653adc070d9ba75e2929ffedf`. Apply с тем же digest, заполнение шаблона, bounded context и `pnpm docs:protocol:check`: source `612d58d69290cc59c3545e90e7d1be2495707550`, run `49000566195`, job `150716117553`, catalog 63. Actual authoring receipt хранится в [creation evidence](../research/evidence/lmu-foundation-20261212/docs-authoring.json). Это доказательство процедуры создания документа; полный run `612d58d` завершился failure по отдельным source/lint gates и не объявляется native PASS. Последующие изменения этого maintained документа не переписывают исходные creation bytes/receipt.

## 9. Внешняя поставка

Выбран текущий private **0.3.0** source cohort; его version bump ещё не доказывает фактическую поставку архива. README/BOOTSTRAP допускают проверенную private archive delivery, public npm не является prerequisite этого increment.

Accepted delivery: сохранить исходный `.tgz` из успешного resulting-main CI вместе с source/lock/compiler/hash/receipt identity в existing retained-artifact route; затем выполнить clean installed consumer journey на этих exact bytes. Не repack, не overwrite genuine 0.1/0.2 inputs и не выдавать branch source за опубликованный package. Existing 0.2 published tutorial остаётся корректным историческим маршрутом; README теперь ведёт в квалифицированный current0.3 recipe в existing usage guide.

Namespace уже `live-module-updates`, новый не нужен. В LMU сейчас шесть active workflows, publisher среди них нет. Будущая public npm route должна переиспользовать [central trusted-publishing workflow](https://github.com/agent-teams-ai/.github/blob/ff94f77116923d7842a37a8004a5f4e31d65201e/docs/npm-trusted-publishing.md), как existing Get Modular caller; не создавать отдельный release framework. Для неё потребуются фактические npm package write rights и exact trusted publisher/environment. GitHub owner account и anonymous package read не доказывают такие права; public publish не заявляется и не добавляется как искусственный technical merge blocker.

Credentials/trusted publishing authority не заменяются тестовыми. Отдельный independent human first-use остаётся genuine human observation; 14 agent research cases его не заменяют. Existing issue #46 сохраняет свою область и **не является обязательным gate технического merge LMU**: исходный A.1 допускает agent author journey. Не повторять прежнюю ошибку, объявляя всю техническую работу заблокированной из-за human trial.

## 10. Последовательность исполнения и gates

### P0 — plan и contract audit
- [x] Re-read current main/source ownership; no other open LMU PR.
- [x] Record latest pre-adoption breaking authorization in usage policy.
- [x] Three independent source/plan audits: contracts/breaks, history/recovery, DX/reuse; substantive corrections below.
- [x] Review integrated implementation plan again against actual code/acceptance.
- [x] Select complete refusal alias; keep semantic unions, ordinary ports and Node support explicit; reject speculative registries/SDK/automatic retry.
- [x] Create maintained Markdown plan through actual Docs Protocol find/new dry-run/reviewed apply/context/check; preserve actual receipt and remove the temporary creation step.

### P1 — ordinary contract and useful examples
- [x] Code selected refusal inconsistency and fresh installed positive / shared negative type cases (`5079765230b823bf01fc16449690b9d8167f7bda`).
- [x] Confirm all applicable gates for this correction on final implementation head `b11f3d539504633494c1285a357c1b031efc2332`; exact execution below.
- [x] Implement one focused authoring workload using existing owners/packed pipeline: 11 cases, commit `e237e3e5dce134ee52835cd2c14f9634720a83b6`.
- [x] Qualify positive/negative semantics, current-view preparation and business retry on `e237e3e`: native Node24/26 both 159/159, zero failed/cancelled/skipped/TODO; admission and packed workflow success.
- [x] Select private 0.3 cohort; retain actual emitted-JS baseline from run `48997701252`/attempt1 on genuine 0.2. Node24/26 emitted members match. Integrate frozen-byte replay for fresh0.3 and retained0.2 at `c4642ca`; final implementation-head replay passed with the complete installed gate.
- [x] Update owning usage/navigation and 0.3 migration guide for implemented ordinary scenarios; HIST-2 explanation follows actual native evidence.

### P2 — HIST-2 reference
- [x] Implement owner identity/era/retention semantics without a second store; first six PostgreSQL cases qualified on `4dff5ac5`, exact runtime evidence below.
- [x] Implement actual E2/native close/finalization route with independent source review; all ten native history rows passed on the final implementation head.
- [x] Execute the finite native journeys, including crash/race/budget negatives.
- [x] Preserve scoped qualification: private native reference vs public library vs production Host.

### P3 — delivery and final review
- [x] Complete actual repository Docs/compiler/source/packed/native gates on final implementation head `b11f3d539504633494c1285a357c1b031efc2332`.
- [x] Independent source, lifecycle and DX reviews; fix all critical/material findings.
- [x] Resolve actual review threads/conflicts; recheck identity/rulesets/checks for the exact implementation head.
- [x] Existing authorized squash merge of PR #69; no protection changes and no fabricated separate approval.
- [x] Verify resulting main `90b43f060f8c1d6ff92947577202f9eb2db27771`: all applicable push checks succeeded, including native [run 49007317233](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49007317233). Actual merged author/email were independently verified; the PR-only commit-author-identity status had passed on the exact source head.
- [x] Retain the exact resulting-main private0.3 archive through the existing route; qualify clean external installation/useful behavior on merged retention `06c1a44ca36638a49e327188693ef32bf227f4bf` in [run 49009843512](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49009843512), both runtimes. Public npm remains separate and unselected.
- [x] Retain the original main-reader bytes with a filename mapping, pin the current source/retention recipe and remove the two temporary capture/reader steps. The permanent CI file is restored byte-for-byte; this finishing change's merge/check status is recorded by GitHub, not by a self-issued document certificate.

No repeated full native runs without a changed relevant input or diagnosed failure. Existing CI is reused, including draft-PR checks. Queue/running jobs are waited normally. Skipped/missing/stale does not mean PASS.

## 11. LOC and complexity

The earlier research estimate is an envelope, not a code quota. Selected breaks may change it. Existing config/stream/state/recovery cases are reuse, not new debt.

- API policy / uncovered immutable variance integration: 0–140 new T/helper, 80–150 D.
- Useful semantic/ownership/mixed-domain/current-view/business-retry/emitted-JS work: 670–1200 T/helper, 150–280 D.
- HIST-2 existing-owner implementation: prior envelope 450–900 owner code +700–1400 qualification T +160–260 D, assuming actual authority/storage/native seams. In the current repository this owner is a **private TEST reference**, not a production adapter.
- Generated/frozen JS200–330 and retained variance source are counted separately.
- Reference algorithms/laws transferred into native qualification are not counted twice.
- Missing production Host, supervisor, multi-host failover, public publisher rights and human trial are not hidden inside these LOC.
- A real core correction such as complete refusal alias is counted as changed source; no artificial goal of zero core LOC.

Scores are engineering judgement: selected HIST-2 reliability9/10, architectural confidence8/10, complexity6/10; precise owner implementation size confidence5–6/10.

## 12. Market evidence, applied critically

- [OSGi](https://docs.osgi.org/whitepaper/semantic-versioning/030-background.html): API user and implementer compatibility differs; apply role distinction, not Java-specific version rules.
- [Temporal Continue-As-New](https://docs.temporal.io/develop/typescript/workflows/continue-as-new) and [entity workflow](https://docs.temporal.io/design-patterns/entity-workflow): history boundaries and handler join; Update ID dedup is not automatically cross-run. No workflow engine is added to LMU.
- [AWS idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/): late retries, payload mismatch and actual receiver atomicity; no blanket exactly-once claim.
- [Envoy hot restart](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/operations/hot_restart): separate new admission/readiness from old drain and physical process lifetime.
- [OpenClaw hot reload](https://docs.openclaw.ai/gateway/configuration/hot-reload): current targeted lifecycle, queued request wait and generation retention already exist. Superiority requires useful evidence, not a restart-only caricature.
- Existing repository research also covers OSGi/JetBrains unload, VSCode/Backstage/Grafana authoring and Paperclip plugin ownership. Reuse relevant ownership lessons; do not clone their platforms.

## 13. Completion truth

The selected contract, authoring, private history-reference and private archive-delivery scope is implemented and qualified. Every ledger entry records exact source/profile and distinguishes implementation, execution, review, merge and archive delivery. This maintained reference preserves the original failures and subsequent corrections.

Current confirmed result: final implementation head `b11f3d539504633494c1285a357c1b031efc2332` passed its complete required checks and independent source/lifecycle/DX reviews before the authorized squash merge to `90b43f060f8c1d6ff92947577202f9eb2db27771`. The exact successful source checkpoint follows the preserved historical failures below. Resulting-main checks succeeded separately on `90b43f0`; original main archives and native receipts are retained in the private0.3 artifact folder. Clean external delivery succeeded on merged retention `06c1a44ca36638a49e327188693ef32bf227f4bf`, with both original reader receipts retained and the current recipe pinned to source and retention identities. Runtime/Keeper and real products remain paused/out of scope.

### Review record — round 1, 12 December 2026

- **Contracts:** fixed incomplete refusal vocabulary while preserving required cause; positive test is fresh-only because genuine older archives contain the old alias. Keep historical variance/archives intact. Avoid broad semantic union opening and unqualified Node range changes.
- **DX/reuse:** use one current-artifact workload and existing native owner helpers. Current-view policy must be identical at read and conditional commit. Business receipt is bound to receiver/business key/payload, not LMU attempt or executing generation; replay still checks selected current authorization.
- **History/custody:** preserve two durable commit points, allow earlier admitted work in DRAINING, reserve terminal growth, distinguish installation catalogue from purgeable history, protect anti-reuse after deletion, and commit rollover before final authority close.
- **Evidence:** old retained caller is TS, not historical emitted JavaScript. Establish first actual emitted-JS baseline from an executed compiler/CI result; never attribute handwritten/recompiled bytes to an old delivery.
- **Scope:** legacy H2 Runtime handoff remains paused; HIST-2 is LMU-local. Human first-use is separate research, not a newly invented merge gate.

Every remaining item above still needs its own implementation/qualification; prior main and research lab results are not substituted.

### Review record — round 2, 12 December 2026

- **Authoring oracles:** replaced weak shape-only checks with actual UTF-8 output and semantic revision refusal; added caller input mutation after await, schema/grants changes during B preparation, useful A while B is held, and receiver-owned business idempotency. Independent reviewers found no remaining material finding in the committed workload.
- **Emitted evidence:** an independent reader fetched both official job logs and the committed fixture. Reconstructed Node24 capture equals the committed 23,563-byte JSON exactly; three emitted JS members have identical hashes/bytes on Node26. The replay path has no compilation or regeneration fallback.
- **HIST-2 source findings, being fixed before integration:** initial finite/history acquire must choose policy under the same canonical row lock before advancing epoch; cutoff ends Host exact-replay eligibility before physical deletion. During the cutoff→delete window, the historical effect is not undone and storage remains charged. Public lookup remains unknown rather than gaining a hidden expired variant. Scope refusal prohibits a later effect and never fabricates a rejected receipt for an earlier committed original.
- **Long-lived catalogue:** live installation/reconstruction facts remain separate from expired command history. Per-era publication uses scoped generation identity; a reusable local label in a new era is valid, while an old complete generation identity cannot resurrect after purge.
- **Delivery boundary:** private0.3 archive qualification is accepted; unconfigured public npm and human first-use are not substituted for or appended to technical merge gates.

### Review record — round 3, 12 December 2026

- **Durable recovery reserve:** a second quota audit found that control requests could consume the next-era checkpoint/bootstrap reserve. The correction separates ordinary/control/seal admission classes: controls preserve the transition floor; seal transfers it once into charged reservation. Real signed control-saturation cases cover record and byte limits independently, exact old receipt replay, absence of an overflow intent and successful seal/rollover/purge. These new cases require actual CI execution.
- **Integration findings from CI:** classify the new helper within the existing development-only PostgreSQL boundary, retain exact entrypoints, simplify the private acquire signature and parser, and extract the existing evidence inventory from the long native test. Do not suppress diagnostics or raise limits. Remaining source/runtime errors remain normal implementation work.
- **Native Host recovery:** source review found a retry after known rollover could attempt to join an already closed authority when endpoint close had failed. B2 must retain the known rollover and retry the original endpoint cleanup; its native discriminator displaces/restores the actual owner-marker inode. B2 is not complete merely because B1 SQL cases exist.
- **Scope guard:** the new bounded-history profile refuses the unqualified process-cohort combination before startup. There is no claim of recovery-only supervisor adoption or automatic restore detection.

### Executed checkpoint — B1, 12 December 2026

Source `4dff5ac5a172bcaf0c4aa28e0406a57bb18c8472`, [native run 49001632523](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49001632523), attempt 1: Node24.22.3 job `150719642703` and Node26.12.1 job `150719642708` each passed 159/159; failed/cancelled/skipped/TODO = 0. All six `history-*` names were observed in both completed job logs, including original seal/replay, record and byte bounds, concurrent initialization/incarnation admission and the two control-saturation cases. Aggregate `150721291672`, admission and packed qualification succeeded. The former `612d58d` failure remains recorded; it is not relabelled.

The existing ordinary and PostgreSQL producers returned identical original private0.3 archives: 32,778 bytes, SHA-256 `e73d3a55320abcdc1f540dc8940b08a53ca5d155c81262d2f0e4dfdd73b00f20`, with matching archive bytes on both runtimes. This exercises the retention transport and records original producer/consumer receipts; final resulting-main retention and external replay remain unfinished. B2 Host renewal/crash/reconstruction cases are not implied by this checkpoint.

### B2 implementation and independent source review

The existing Host now seals before irreversible drain, joins actual admitted/native work before rollover, retains a known rollover across a later endpoint-cleanup retry and reconstructs the same head in a new physical owner. Its existing command handlers were extracted without moving mutable lifecycle ownership. The private native lane keeps one history-control slot and one synchronous release-only slot separate from six other recovery slots; the finite default remains unchanged.

Ten new native rows cover actual held descriptors, known/unknown seal, incomplete cleanup, native PostgreSQL publication, saturated recovery lanes, twenty exact E2–E21 transitions/final E22, signed cold-vs-used catalogue identity, total catalogue capacity24, controlled crash windows and repeated failed reconstruction. The post-rollover crash oracle observes zero actual FDs while the original process is still alive, before SIGKILL. The seventh SQL/control row races two real PostgreSQL backends on the same original rollover and requires one retained outcome/era increment. The late-settlement row compares persisted closure time with a real server timestamp sampled after publication.

Contract, lifecycle and DX source passes found no remaining material issue in this candidate. These rows are implemented and reviewed, not yet marked executed by this paragraph. Final-head native gates and immutable delivery still govern completion.

### Review record — round 4, integrated native boundary

The first B2 execution stopped at five lint diagnostics before PostgreSQL/native journeys. The correction preserves the existing exact-inode cleanup and ENOENT-only treatment, removes two optional accesses only after prior narrowing assertions, and extracts the existing Host close lifecycle into a private helper. Mutable phase and management recovery remain connected to the actual Host; no second authority, lifecycle algorithm or public abstraction is added. Source inventory and the explicit development-only architecture boundary include the helper. Existing quality thresholds remain unchanged. Independent semantic review precedes the next CI run; its result is recorded separately.

### Executed B2 correction — native transport admission

The integrated lint correction `2c6682aa1f381aeed48912464728e83e47665f2a` passed source/type/architecture checks and executed all seven SQL/control history rows and the first four native rows on Node24 and Node26. [Native run 49004416803](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49004416803), jobs `150728586316` and `150728586437`, then reported 158/159: the recovery-reserve case observed four blocked lookups where it required six. The cause was the fixture's synchronous burst through the existing four-pending-write transport, before two requests could reach the Host. It was not a PostgreSQL pool ceiling.

The narrow correction waits for each actual PostgreSQL blocked-backend witness before sending the next frame while retaining all six original lookup promises concurrently. It still requires refusal of a seventh ordinary recovery request, an actual seventh reserved seal backend, independent held-call release and the original six receipts. No transport/Host capacity, timeout or oracle is weakened. Both failed runtime runs completed normally; the source change receives a fresh run instead of a blind rerun.

### Executed checkpoint — complete B2 behavior and final boundary correction

[Run 49005294217](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49005294217), source `820b3daf6eb5c9f41d062d9c0c8d02ca3af31a3d`, attempt1: Node24 job `150731446509` and Node26 job `150731446411` each passed 159/159 and emitted all 17 expected HIST-2 case names. The actual control-reserve case observed all six original SQL lookups and the seventh reserved seal. The later signed-catalogue, capacity, held-invocation crash, post-rollover crash and failed-reconstruction cases also completed.

The full workflow still failed its subsequent Foundation boundary gate. `renewal-scenarios.ts` already belongs to the private PostgreSQL reference, and `module-tests` already permits that boundary. Its explicitly reused `renewalCaseSupport` is now declared as one exact TEST entrypoint, matching the existing lifecycle/cohort scenario entrypoints. This avoids a second façade or copied scenarios. No wildcard, package export, allowed dependency, quality limit or public runtime boundary changes. Two independent source reviews accepted this correction; the next normal CI run is the acceptance gate.

### Executed checkpoint — final implementation head and merge

Final source `b11f3d539504633494c1285a357c1b031efc2332`, [native run 49006196524](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49006196524), attempt1: Node24.22.3/job `150734314536` and Node26.12.1/job `150734314612` each passed **159/159**, with zero failed/cancelled/skipped/TODO. The complete workflow, including the corrected Foundation boundary, succeeded. Compiler/source/packed/portable-document/admission/identity and Actions analysis checks passed on that same implementation head. Independent contract, lifecycle and DX reviews found no remaining material source finding; these reviews are not represented as a separate GitHub APPROVED.

The native receipt contains **81 rows: 70 passed and 11 expected rejecting controls**, with all seven SQL/control and ten native HIST-2 cases, plus the eight public authority laws. This source-bound result closes the implementation and review work without rewriting the earlier lint, transport-admission or Foundation failures.

[PR #69](https://github.com/agent-teams-ai/live-module-updates/pull/69) was squash-merged to main `90b43f060f8c1d6ff92947577202f9eb2db27771`. Its resulting-main native [run 49007317233](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49007317233) completed successfully. Node24 job `150737886399` and Node26 job `150737886312` each passed 159/159, with zero failed/cancelled/skipped/TODO and all 17 HIST-2 rows. The aggregate, packed/portable, admission and Actions analysis also succeeded. Original resulting-main archive/receipts are retained without repack; HTTPS installation from a merged retention commit, final guide pins and removal of temporary capture/reader steps remain delivery work. A new archive is not reconstructed from branch bytes or labelled published before that route executes.

### Original main archive retention

The [private0.3 provenance record](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/provenance.json) binds the original 32,773-byte archive to main `90b43f060f8c1d6ff92947577202f9eb2db27771`, source/production trees, TypeScript 7.0.2, root lock, successful native run/attempt/jobs and all original receipt hashes. The archive SHA-256 is `b2f174322d352b764a44681f1b1a4b5feac2b7ecf6b2c31d0e4d0f9199d54f91`. Both runtimes' ordinary and PostgreSQL archives were byte-identical. Nine retained files preserve their original CI bytes; the provenance record is separately authored and unsigned. Provider ZIP digests are identified as provider-reported; no independent ZIP download is claimed.

The temporary reader in the existing native workflow qualified the fixed producer source and archive identity against actual merged retention `06c1a44ca36638a49e327188693ef32bf227f4bf`. It downloaded the archive via HTTPS and ran outside the physical checkout with a fresh npm cache. The successful PR candidate was followed by the separate resulting-main execution below. Original main-reader bytes and the literal source/retention recipe are retained; the two temporary capture/reader steps are removed, restoring the original permanent CI file exactly.

### Executed checkpoint — merged retention and private delivery

[PR #70](https://github.com/agent-teams-ai/live-module-updates/pull/70) was squash-merged to `06c1a44ca36638a49e327188693ef32bf227f4bf`, with canonical owner author/email independently verified. Actual `push`/`main` [run 49009843512](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49009843512), attempt1, completed successfully. Node24.22.3/job `150746140870` and Node26.12.1/job `150746140941` each passed 159/159, zero failed/cancelled/skipped/TODO, and their external readers both reported `passed`. All applicable main push checks succeeded.

Both readers installed the original source-main archive (32,773 bytes; SHA-256 `b2f174322d352b764a44681f1b1a4b5feac2b7ecf6b2c31d0e4d0f9199d54f91`) from the actual merged retention commit via HTTPS. They verified SHA-256/SRI, version, a real installed directory and the exact ordinary lock graph, then observed B for new calls while retaining A, a subsequent replacement, original releases, and all eight public authority laws. Their physical reader directories were outside the producer checkout. This is native Node consumer execution, not a human first-use or product deployment.

Original [Node24 reader](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/published-reader/06c1a44ca36638a49e327188693ef32bf227f4bf/node-24.22.3/reader.json), [Node26 reader](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/published-reader/06c1a44ca36638a49e327188693ef32bf227f4bf/node-26.12.1/reader.json) and [retention mapping](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/published-reader/06c1a44ca36638a49e327188693ef32bf227f4bf/retention.json) preserve inputs, downloaded originals, single-import rewrites, package/lock, exact programs and stdout/stderr. There are 24 original files per runtime, including valid zero-byte logs. Archived TS/MJS and nested package manifests receive only a `.txt` filename suffix so current source discovery does not compile historical evidence; their bytes and original logical names are unchanged. The separately authored mapping is unsigned and binds originalName → retainedPath, original SHA-256/size and Git blob identity.

README now starts with the [current installed recipe](../architecture/cooperative-operation-usage.md#install-and-exercise-the-retained-private-03-archive). Historical0.1/0.2 inputs, the sealed emitted-JS baseline and actual failed-run records remain unchanged. Final source/provenance/recipe and scope reviews are recorded with this finishing PR; no independent GitHub APPROVED is fabricated. Runtime/Keeper, real products, public npm and independent human first-use #46 remain in their stated separate scopes.

## 14. Active successor — reusable Host and coherent graph (2026-12-12)

**Authority:** the owner's follow-up after #69–#71 assigns the remaining LMU
Host/profile and connected-graph work end-to-end, permits justified breaking
changes before adoption, and assigns public publication/support to another
agent. This section is the current execution map. Sections 1–13 retain the
completed private 0.3 increment and original failures; their completed status
does not complete this successor.

**Observed starting point:** main `b4441cd67d880b88e7acb9ca39287413305c9978`,
no open LMU PR, no later local implementation recovered from the handoff.
The current native PostgreSQL class is a TEST owner, with document/installation,
cohort and fault-injection responsibilities. It is not the reusable adapter.
The ordinary `UpdateAuthority` contract already supports the required semantics.

### 14.1 Outcome, owners and bounded exit

Deliver one optional concrete Linux/single-machine/PostgreSQL authority profile
that projects its own exclusive canonical state into the existing synchronous
LMU authority port, plus a useful 256-component connected GM closure in the
existing installed fixture. Projects must be able to reuse the adapter and
ordinary operation without copying a test Host's SQL/protocol or a second update
coordinator. The owning decision is
[ADR-0009](../decisions/0009-single-host-durable-authority-and-coherent-closure-qualification.md).

| Lane | Allowed changes and owner | Exit evidence |
| --- | --- | --- |
| H: reusable Host authority | Root integration owner: optional production adapter under `src/features/update-operation/adapters`, its curated entry, bounded persistence and boot/close wiring | Installed consumer, real PostgreSQL, exclusive native owner, exact original receipts, useful restart/recovery and physical resource observations |
| G: coherent graph | Parallel writer: existing `tests/qualification/composed-document` reference and its existing installed consumer campaign | 256 useful processors with shared dependency and aggregate; whole A/B behavior, failed readiness, exact cleanup and independent rejecting oracle |
| D: contracts and delivery | Root: this plan, ADR-0009, maintained usage/ownership/navigation, package/lock/profile/compiler files, PR and evidence | Multiple real review rounds, fast/full native gates on actual candidate, protected merge and resulting-main verification |

Runtime/Custody Keeper development remains paused. No GM or EF implementation,
product repository, public npm/support policy, arbitrary external effects,
untrusted execution, multi-host failover or stale-backup restoration is assigned.
The selected resource/restart profile covers resources whose lifetime ends with
the actual serving process; surviving remote registrations need their owner.
No central governance/identity fix is folded into this PR.

### 14.2 Decisions before implementation

| Option | Incremental production/integration LOC / tests LOC; engineer-days | U/N/C | Decision and falsifying risk |
| --- | --- | --- | --- |
| Optional concrete authority; existing LMU/GM contracts | 900–1,600 / 800–1,400; 4–7 | 8/8/6 | Selected. One writer, explicit native exclusion, ORM-owned transactions and original receipts. Must reject a contender and any stale epoch; unknown transport cannot reopen serving. |
| Generic durable-store framework with separately implemented backends | 600–1,100 / 1,000–1,700; 5–9 | 6/7/7 | Not selected. It postpones the actual storage proof and makes every project assemble correctness primitives; no second qualified backend currently justifies that abstraction. |
| New asynchronous distributed authority/core API | 2,500–4,500 / 2,500–4,500; 10–20 | 5/7/9 | Outside the selected profile. Needed only for independently serving Hosts; it expands failure semantics and threatens the synchronous admission invariant. |

Scores are engineering judgments for each stated scope, not measured SLAs.
Graph work is 0 production LMU LOC and approximately 500–900 fixture/test LOC;
documentation, generated files, vendor packages and runtime installation are
excluded. Estimates are planning ranges, not quotas. Largest risk is wrongly
equating a known receipt or a lost database connection with serving readiness.

**Breaking-change audit:** retain root module-author and `UpdateAuthority`
contracts unless execution demonstrates an actual missing seam. A concrete
optional adapter may impose and document its own narrower identifiers, storage,
native ownership and restart policy; this is not silently imposed on ordinary
consumers. No compatibility shim, duplicate root API or speculative callback.
An optional Node/ORM entry must not add those dependencies to ordinary imports.

### 14.3 Host contract and persistence

Use exact matched stable MikroORM core/PostgreSQL 7.2.13, observed again from the
official registry during this task, with the already-qualified declaration-only
patch if still needed. The [central ORM qualification](https://github.com/agent-teams-ai/.github/blob/main/docs/backend-stack-versions.md#mikroorm--selected-stable-orm)
is the dependency authority; native LMU semantics still need their own evidence.
Use explicit entities and operation-scoped EntityManagers. No new direct-pg
CRUD, global EntityManager, generic repository framework or pool per module.
Schema installation/migration is an explicit administrative action before
serving; opening an existing domain must not run destructive schema sync.

The concrete profile has one fixed domain, durable incarnation, monotonic owner
epoch, full committed candidate/head, publication basis, enabled state and exact
original receipts. Relevant limits are explicit and persisted so reopen cannot
silently enlarge or change the accepted profile. Ordinary business data,
permissions, artifact admission and resource ownership stay outside this schema.

Native ownership uses the same stable Linux flock inode and one serving process,
not a timeout lease. Verify actual process-held exclusive ownership before boot
and synchronously at admission. Record the lock identity with the domain; a
different inode/path or a second local attachment must not create another
canonical writer. A paused process retains exclusion. A successor starts only
after actual predecessor exit or a complete in-process close of its runtime,
authority flights and owned resources. Do not unlink or replace the lockfile.

Every durable mutation closes local admission synchronously before any await.
Its transaction locks the same domain row and checks epoch, full original
binding, head, basis and profile. Publication and immutable receipt commit
together. Candidate code, loader evaluation and resource disposal run outside
that transaction. Commit acknowledgement and canonical visibility/readback are
separate; no older snapshot may overwrite newer state.

A transport error retains `unknown`. Historical lookup cannot clear unrelated
original work. If reconciliation retries an admitted conditional publication,
it repeats only that same deterministic, idempotent database transition under
the original request; it never reruns preparation or a business effect.
Repeated ID with changed meaning cannot inherit another request's receipt.
No absent row, local timeout or driver Promise settlement proves a still-possible
write was rejected. Keep physical database-call custody until actual settlement.

Boot stays closed while obtaining exclusion/epoch and canonical state. Rebuild
only the exact committed descriptor, establish actual readiness, and transfer
the initial owner once. Disabled state reconstructs no callable generation.
Failed reconstruction retains/cleans its actual partial owner. Never replay a
crashed `startUpdate`; old preparations belong to the old process-bound profile.

The first concrete adapter uses a **persisted lifetime count/byte cap for the
whole domain, with no purge**. Exact replay precedes capacity checks. Reopening
refreshes process-local state and allocates a new epoch; it does not reset the
durable cap, forget generation identities or extend the accepted profile. At
capacity, fresh publication refuses before effect and retained original lookup
continues. Generation identity remains bound to its original full descriptor
across restart. HIST-2 remains a separately qualified TEST history profile; its
turnover machinery is not silently promoted into this adapter. A later explicit
quiescent turnover implementation can use the existing opaque authority port
without changing module authors' contracts. No unlimited-history or continuous
availability claim is made by this bounded adapter.

The boot helper owns this exact handshake: native exclusion and canonical epoch
while externally closed → reconstruct the committed descriptor and ready owner
→ construct ordinary LMU without exposing its facade → successful one-time
initial transfer → expose serving. This allows the factory's synchronous
internal authority read without permitting an external early invocation.
Failed construction keeps/cleans the untransferred owner. Same-process
reattachment stays blocked until the old session is permanently sealed,
ordinary runtime ownershipReleased is true, and every original authority call
and actual resource cleanup has settled; closing only the adapter is insufficient.

### 14.4 Host acceptance and independent oracles

Reuse the existing disposable PostgreSQL19 infrastructure and packed-artifact
helpers. The new suite exercises the actual exported adapter, not a test clone.

| Case | Independent observation |
| --- | --- |
| Useful A→B while A held | B useful output before A finishes; retained A output and exact native owner survive; A disposal follows actual settlement |
| Exclusive live/SIGSTOP owner | Contender cannot boot/evaluate/serve; stable inode and process identities observed |
| Lost publication reply / readback failure | Actual database has original outcome; gate closed while uncertain; original lookup/recovery makes no second publication |
| Queued/overlapping mutations | First result cannot open while another original may mutate; older readback cannot undo disable/basis |
| Restart before/after commit | Successor rebuilds exact committed descriptor; never repeats crashed preparation |
| Old database backend around takeover | A pre-epoch commit is observed; a post-epoch old writer cannot overwrite successor |
| Disabled restart | No callable generation or new generation resources; history still truthful |
| Changed request, stale basis/head, reused generation | Definite rejection without duplicate effect; original receipt unchanged |
| Capacity across restart | Persisted count/bytes stay bounded and unchanged on reopen; exact replay works at capacity; no purge or generation reuse |
| Boot/initial transfer/shutdown failure | Failed initial attachment cleans its own owner; held or incomplete old runtime blocks second attachment in the same process; close joins original calls |
| Ordinary root isolation | Existing dependency-free root and optional Resources/testing consumers keep their actual installed closure |

Where an existing authority law requires synchronous test controls, drive the
same owner through the existing native harness rather than blocking an ORM
Promise in the serving process. Eight law names remain meaningful obligations,
not a reason to invent a second implementation just for the law runner.

### 14.5 Coherent GM graph acceptance

Use existing public `defineContract`, `declareModule`, `implement`, `compileComposition`,
`many`/explicit bindings, `assemblyFor().prepare()` and `prepared.run()`.
One graph contains **256 section processors + a shared normalization/resource
dependency + one aggregate** (and any explicitly counted injected input).
This is one update domain, distinct from the already-qualified 100/500
independent domains. No source forest or 256 no-op services merely for a count.

Every section contributes ordered useful output; one generation-specific shared
dependency affects all results and is constructed once. The independent oracle
uses input text and handwritten A/B expectations, not the implementation's plan
or returned census. Capture actual plan membership/edges separately.

Hold A after real work, construct B and hold final readiness: fresh calls still
return complete A. After B publication, fresh calls return complete B while
held A finishes with A's entire dependency closure. Actual A/B descriptors
remain separately owned. Failure of a distinct C candidate after acquisition/readiness cleans only C;
incompatible contract refuses before acquisition. Final shutdown releases
original resources exactly once and leaves an unrelated sentinel intact.
A deliberately mixed/missing section must fail the useful-result oracle.

Run the new coherent graph once in the existing installed Node campaign.
Maintain existing Chromium regressions; do not describe this new graph as
browser-qualified without running that specific profile.

### 14.6 Industry evidence and deliberate limits

- [PostgreSQL connection status](https://www.postgresql.org/docs/19/libpq-status.html):
  a broken connection may have unknown transaction status. This motivates the
  lost-reply/readback discriminator, not a new retry framework.
- [PostgreSQL locking](https://www.postgresql.org/docs/19/explicit-locking.html):
  row locks serialize state transitions; advisory locks are session/transaction
  scoped. A dropped database session does not prove the old JS process stopped.
- [PostgreSQL durable acknowledgement](https://www.postgresql.org/docs/19/wal-async-commit.html):
  retain fsync/full_page_writes/synchronous_commit qualification; local successful
  calls alone are not a power-loss claim.
- [MikroORM transactions](https://mikro-orm.io/docs/transactions):
  use operation-local EntityManager and pessimistic transaction locking rather
  than a new storage abstraction or global identity map.
- [OSGi Core 8 wiring](https://docs.osgi.org/specification/osgi.core/8.0.0/framework.wiring.html):
  in-use old revisions retain their wiring. The useful analogy is closure
  affinity; OSGi refresh may stop dependent bundles, so it does not establish
  uninterrupted LMU replacement.
- Existing [LMU research index](../research/README.md) retains OpenClaw, Piral,
  Effect and Resources observations. Reuse their owner distinctions; do not
  treat feature lists or marketing as implementation guarantees.

### 14.7 Review, verification and delivery ledger

1. [x] Refresh main, open PRs, handoff and existing source/ownership.
2. [x] Independent preliminary reviews: Host boundary/unknown outcomes and
   useful large-graph implementation. Both found no justified root API break.
3. [x] Opened [Draft PR #73](https://github.com/agent-teams-ai/live-module-updates/pull/73) with the reviewed plan and ADR before implementation.
4. [x] Independent concrete-plan review accepted the architecture and identified
   readiness handshake, same-process reattachment and durable lifetime-cap
   clarifications. All three are incorporated above. Graph review corrected the
   separate C failure identity and confirmed existing installed routes.
5. [x] Implement H and G in non-overlapping paths; root owns shared integration.
6. [x] Focused strict source/installed-consumer compilation, installed graph
   checks, self-review and the 19-case installed PostgreSQL Host campaign passed
   on both exact runtimes at the source checkpoint recorded in §14.13.
7. [x] Independent implementation reviews completed; material source and oracle
   findings corrected, with affected local compilation/lint/source gates passed.
   This entry records source review; native execution is recorded in §14.13.
8. [x] Existing Docs/FMS/topology/typed/source gates and complete native Node24/26
   CI passed on `8a157396`, including existing native/Chromium regressions.
   The final documentation successor must retain its own required checks.
9. [ ] Inspect exact head, source attribution, threads, actor and live rulesets;
   use existing owner merge route with protections unchanged.
10. [ ] Verify actual merged commit/author/tree and applicable resulting-main CI;
    record source/artifact identities and remaining profile limits.

Focused commands: installed `docs:find/context/check`, `check:fast`, `build`,
the added native authority suite, existing composed installed suite, then
`quality:typed` and complete `pnpm check` through the existing CI.
Local PostgreSQL19 source build is additional evidence; the selected Ubuntu
PGDG packages, Electron/Chromium and exact Node24.22.3/26.12.1 remain native CI
gates. No new required workflow or branch-protection change is planned.

Rollback is the ordinary reviewed source revert before consumer adoption.
Never roll back the durable database by restoring an old backup as if it were
an ordinary process restart. Preserve migration/schema identity and original
evidence; do not overwrite previously retained 0.1/0.2/0.3 archives.

### 14.8 Graph checkpoint — isolated installed Node24 qualification

The coherent graph implementation now uses the existing compiled/packed/installed
reference. Its actual GM plan has 259 selections and 513 dependency edges: 256
section processors, a shared normalizer, aggregate and one resource input.
The focused local Node24.22.3/TypeScript7.0.2 run passed all eight lifecycle/oracle
rows, with actual native descriptor identity observations. Each A/B graph served
768 total section normalizations across its exercised calls; A/B/C each released
its one native owner exactly once. The source/consumer strict compilers and
existing FMS/CMS/dependency/typed-source gates passed. No browser claim is added.

Two initial source qualification failures are retained as corrections: the
three new module kinds needed explicit CMS group reachability, and numeric-only
GM identifier segments were invalid. A small real group and n0..n255 segments
fixed those cases; no source limit or checker was relaxed. A self-review also
made the incompatible D case otherwise valid and raced barriers against original
operation settlement so a real failure is reported promptly.

Independent source review found no material graph correctness issue. Local
evidence is in the current worktree's .qualification/evidence/composed-document
identities and coherent-focused reports; uncommitted Host packaging changes mean
this is not represented as a final-head full-package CI result. The existing
CI subtest will retain coherent-node.json bound to its actual candidate archive,
lock, emitted consumer and installed JavaScript inventory. At that checkpoint,
Host implementation and final combined native/merge gates were still pending.

The published graph checkpoint
[`af89be9d1339dfd6dc9440b62c61a8ed8cdaa825`](https://github.com/agent-teams-ai/live-module-updates/commit/af89be9d1339dfd6dc9440b62c61a8ed8cdaa825)
subsequently passed the complete
[native campaign 49018160611](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49018160611)
on both Node24.22.3 and Node26.12.1: **160/160 per runtime**, with zero failures,
cancellations, skips or TODOs. The
[packed headless campaign](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49018160578)
and [repository admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49018160858)
also passed. That source does not yet contain the optional PostgreSQL production
adapter; the combined candidate must run its own full gates.

### 14.9 Implementation review and concurrent main integration

The two independent implementation reviews corrected prepared-method receiver
binding, post-readiness compatibility against fresh canonical state, explicit
durability configuration, retained original acquisition after lost replies,
truthful pool-close retry, closed history-observer admission and readiness after
ordinary runtime close. The source review then found no remaining material
issue; native installed fault/ownership qualification remains its independent
gate. Full strict source/portable/tools/tests compilation and source topology
passed. Stock typed lint reported eleven local findings, all corrected; its
rerun passed all 27 source files and 200 rules without suppressions or rule
changes. The distribution build also passed. Two initial local compiler runs were
SIGKILL; the identical compiler/options passed with bounded Go worker/memory
settings. One source-coverage observation correctly rejected concurrent input
edits and was rerun on stable source.

The separate public-publication lane merged
[#72](https://github.com/agent-teams-ai/live-module-updates/pull/72) as
[`51b1d9c5`](https://github.com/agent-teams-ai/live-module-updates/commit/51b1d9c5a56d40e87feffdbaf2f2de420b41fbb7)
while this draft was in progress. Integrate that main unchanged: retain its
manual trusted workflow, public manifest policy and accepted ADR-0008. This
draft's concurrent Host decision is renumbered ADR-0009 without changing its
decision. The providing source is **0.4.0**, separating the added optional entry
from the immutable 0.3.1 release baseline. Its independent npm release remains
outside this assignment. Before merge, check that no in-flight npm promotion
still depends on the previous main tip.

The actual 0.4.0 archive installed with ordinary unpatched MikroORM 7.2.13 peers
in an isolated consumer. Its strict worker/public declaration compilation
passed, with no checkout source or ORM types in the public declaration closure.
The local PostgreSQL19 server then failed before scenarios because this executor
denied creation of its Unix socket (`Operation not permitted`). No native row
is claimed from that attempt; use the existing CI PostgreSQL/Linux environment
for the required fault and process campaign. The synthetic source-dependency
fixture was extended to materialize the new adapter paths and passed its valid
and rejecting controls. A concurrent initial topology-fixture run raced the
unfinished build; a later isolated install was SIGKILL. Those are retained local
failures, not substituted gate successes.

### 14.10 Executed checkpoint — production source before the installed Host campaign

Source
[`cd0ea6a0088e361689e50622c1f76d01d050c8db`](https://github.com/agent-teams-ai/live-module-updates/commit/cd0ea6a0088e361689e50622c1f76d01d050c8db)
completed the existing native tests in
[run 49020398442](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49020398442):
Node24.22.3/job `150780520251` and Node26.12.1/job `150780520261` each passed
**160/160**, with zero failed/cancelled/skipped/TODO tests. The
[packed campaign 49020398449](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49020398449)
and [repository admission 49020398684](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49020398684)
also passed on that source.

The overall native workflow **failed** at the subsequent Foundation source-boundary
check: the Host bootstrap helper imported the internal cleanup-report module
directly. The narrow correction routes those existing helpers through the
authorized application entry. Its local Foundation check then passed source
boundaries, complete source coverage and suppression checks with zero diagnostics;
no policy waiver or rule relaxation was introduced. This correction does not
relabel the failed `cd0ea6` workflow as successful. That source did not contain
the forthcoming installed Host suite, so its 160/160 results do not qualify the
new cases below. The corrected combined candidate still needs its own CI.

### 14.11 Installed PostgreSQL Host census — implementation and review checkpoint

The seven new Host test files are implemented. The top-level test requires an
exact **13 authority + 6 process = 19 case** census, each with a passed outcome,
and a complete process receipt. Both workers compile against the actual packed
0.4.0 public exports with ordinary unpatched MikroORM7.2.13 peers. The latest
full tests project strict compilation, strict installed compilation of both
workers and stock type-aware lint on all seven files passed; lint used the
existing 200 rules without suppressions. These are local source/consumer gates.
**The combined 19-case execution is now recorded in §14.13.**

| Lane | Exact case name | Main discriminator |
| --- | --- | --- |
| Authority | `lost-acquisition-keeps-original-owner-and-closed-startup` | Lost acquire reply retains the original epoch; separate same-PID Worker realm cannot attach |
| Authority | `lost-commit-ack-exact-replay-at-full-capacity` | Exact original receipt/replay at capacity; first publication observation remains unknown |
| Authority | `lost-canonical-readback-close-recovers-before-runtime-join` | Close recovers the original publication before awaiting runtime shutdown |
| Authority | `older-canonical-readback-cannot-undo-newer-disable-or-basis` | An actual older response arrives after acknowledged disable and basis changes without restoring stale admission |
| Authority | `admitted-old-native-commit-serializes-before-successor-epoch` | Original backend blocks the successor; delayed actual COMMIT precedes epoch acquisition |
| Authority | `old-admitted-preparation-cannot-publish-after-recovery-epoch` | Held original preparation cannot publish after its epoch is fenced |
| Authority | `conditional-publication-rejects-stale-head` | A different winner preserves its receipt and rejects the stale candidate |
| Authority | `conditional-publication-rejects-stale-basis` | Changed authority basis produces an exact rejection receipt |
| Authority | `lost-durable-reservation-never-enters-preparation` | Committed reservation with lost reply enters no user preparation |
| Authority | `finite-byte-budget-refuses-before-native-preparation` | Byte capacity refuses before acquiring a native owner |
| Authority | `reconstruction-rechecks-current-basis-after-native-readiness` | Fresh compatibility check releases an untransferred native owner |
| Authority | `maximum-domain-identifier-is-a-valid-durable-key` | The accepted 256-byte domain key reaches real persistence |
| Authority | `each-mutation-overrides-role-asynchronous-commit` | Independent trigger observes synchronous commit despite an asynchronous role default |
| Process | `postgres-host-original-A-work-overlaps-useful-B` | Useful B while original A is held; exact A result and descriptor drain afterward |
| Process | `postgres-host-stopped-owner-excludes-contender` | Actual SIGSTOP retains flock exclusion and unchanged durable authority |
| Process | `postgres-host-killed-owner-reconstructs-canonical-original` | Actual death, same-inode restart and durable identity refusals with spare capacity |
| Process | `postgres-host-disabled-and-full-history-survive-restart` | Disabled restart captures no generation; full history remains bounded after re-enable |
| Process | `postgres-host-explicit-cleanup-retry-releases-original-descriptor` | Original FD and durable ownership remain until explicit cleanup retry |
| Process | `postgres-host-failed-initial-attachment-retains-cleanup-custody` | Failed boot retains its own cleanup debt and blocks repeated attachment |

Independent implementation and oracle reviews covered native wire targeting,
actual backend/PID/row-lock settlement, same-process reattachment, unknown
publication gating, boot/close custody and held invocation affinity. Corrections
include keeping admission closed after an exact historical lookup and a different
acknowledged mutation, tying the successor wait to the captured original backend,
and testing attempt/generation reuse with spare capacity so a full cap cannot mask
either guard. The held-A case now suspends actual invocation work, not preparation.
Cleanup cases independently observe both the original descriptor and the durable
released flag. No remaining material source finding was reported after those
corrections; native execution and final combined/merge gates were open at this
checkpoint. The later execution is recorded in §14.13.

The final scope/acceptance review of `1fd4d9d8` found no material implementation
or profile-limit finding, but identified one missing deterministic schedule in
the accepted overlapping-mutation row. The added nineteenth case holds the real
original PostgreSQL DataRow through ReadyForQuery, completes disable and basis
invalidation through another pool connection, then delivers those unchanged old
bytes. It requires the original driver call/token to drain without restoring the
old enabled state or basis; independent SQL observes the unchanged newer state.
The test/proxy delta passed independent source review, the existing 200-rule
typed lint and full strict tests compilation. Its native execution remains a
separate gate on the subsequently published candidate.

### 14.12 First installed Host execution — retained fixture failure

Candidate [`1fd4d9d8bf3e82e3c14720f8b6139591b1ecd205`](https://github.com/agent-teams-ai/live-module-updates/commit/1fd4d9d8bf3e82e3c14720f8b6139591b1ecd205)
ran the installed Host suite in [native run 49021559037](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49021559037).
Node24/job `150784276993` and Node26/job `150784276984` each passed the 160
existing tests and failed the added Host test: its first publication observation
was committed where the controlled lost-reply scenario required unknown. No
full Host campaign PASS is claimed. Packed qualification
[49021559323](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49021559323)
and admission [49021559163](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49021559163) passed.

Inspection of the actual installed MikroORM7.2.13 execution path identified a
fixture defect: it formats SQL parameters into the simple-query text, whereas
the proxy selected publication only from an extended-protocol Bind payload.
The intended publication fault therefore did not occur. Correct the schedule
by holding the real candidate preparation after its durable reservation, arming
the next actual authority mutation and releasing that same preparation. Keep
the unknown-result assertions, original-backend COMMIT/readback observations
and independent canonical-state checks. This changes no production behavior or
acceptance rule; the corrected 19-case candidate needs its own complete run.

The failed run retained Node24 artifact `16636922593`
(`sha256:7da5bd4559350a8351647e0edad0e9858ff4f8f2fdc696f8b2287d151421520f`)
and Node26 artifact `16636689997`
(`sha256:e8e9c2e1d1cf90b09426780085c1f41103f6a9170df0f1433b8127e0f20aa59a`).
The corrected schedule passed stock typed lint and independent wire/oracle
review; the review checked the actual installed ORM execution source and
confirmed that preparation readiness follows its durable reservation/readback.

### 14.13 Qualified combined source — both native runtimes

Source [`8a15739642493ee88eb76247f4fa4df4753e0038`](https://github.com/agent-teams-ai/live-module-updates/commit/8a15739642493ee88eb76247f4fa4df4753e0038)
passed [native run 49022579146](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49022579146),
including aggregate job `150790104470`. Node24.22.3/job `150787621671` and
Node26.12.1/job `150787621652` each passed **161/161 tests** with zero failures,
cancellations, skips or TODOs. The installed Host test passed in 38.2231s and
33.1808s respectively. Its exact census requires **13 authority + 6 process =
19 cases**, including the original COMMIT/reply faults, out-of-order readback,
physical process exclusion/restart and actual native cleanup ownership.

The same complete campaigns passed the connected **259-selection/513-edge** GM
closure with **256 useful processors**, ordinary root/Resources installations,
existing signed EF joins, Chromium and native PostgreSQL/Desktop regressions.
The new coherent graph itself is qualified in Node; this does not silently add
a graph-specific Chromium claim. Docs, FMS/topology, strict source and isolated
consumer compilation, stock typed quality, Foundation source boundaries,
dev-only dependency and registry checks all passed. The optional consumer used
the actual packed 0.4.0 artifact and unpatched MikroORM7.2.13 peers.

[Packed headless run 49022579226](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49022579226),
[admission run 49022579375](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49022579375),
CodeQL and trusted commit-author identity also passed. The earlier failed
`cd0ea6a0` and `1fd4d9d8` observations remain above with their actual causes.

| Runtime | Retained native artifact | Provider-reported GitHub artifact ZIP digest |
| --- | --- | --- |
| Node24.22.3 | [16638190047](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49022579146/artifacts/16638190047) | `sha256:954571dc8114faa8f8c0cb451962529eec84d762d42f2098d627eada1725d7e0` |
| Node26.12.1 | [16637478419](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49022579146/artifacts/16637478419) | `sha256:fdb4aee2cc047d2e06938e17bcdc3521cc8c6938fcab7edf7d4e149362da0a7b` |

The artifacts retain exact source inputs, installed archive/lock/consumer
identities, `postgres-host/authority-results.json`, the complete six-row
`postgres-host/process-results.json`, native logs and the coherent graph report.
The top-level test validates every expected Host case name and passed outcome
before reporting success. Run IDs and archive digests bind these executed
source/artifact checkpoints to the retained evidence.

Independent source and oracle reviews found no remaining material finding in
this bounded profile after the corrections above. The final documentation successor
only records these results and refreshes navigation; no production or test
behavior changes. Its exact-head checks, owner-route merge and actual resulting
main verification remain mandatory delivery actions in
[PR #73](https://github.com/agent-teams-ai/live-module-updates/pull/73). The merge
and resulting-main receipt belongs to that PR so this pre-merge source record
does not predate or invent those outcomes. Public 0.4.0 npm promotion remains
with its separate owner; Runtime/Custody Keeper and product integration remain
outside this assignment.

## 15. Browser durable authority — owner assignment 2026-12-13

### 15.1 Decision, evidence and scope

The owner requests current PostgreSQL, a useful browser-first durable adapter,
Desktop reuse where justified, and no duplicated PostgreSQL recovery machinery.
The selected implementation is **native IndexedDB plus Web Locks**, in the same
package under `live-module-updates/browser`. PostgreSQL remains the optional
MikroORM adapter. The ordinary root remains portable and dependency-free.
PostgreSQL **19.0 is the current stable release** on this research date; LMU
already pins its actual CI/native authority to 19.0. No deployed database or
unrelated repository is silently migrated by this assignment.

MikroORM really supports browser PGlite (`idb://` persistence) and sql.js. A
shared ORM is therefore possible, but it would add SQL/WASM/assets/engine and
filesystem lifetime for a bounded JSON authority record. Native IDB needs one
short conditional transaction. Share the correctness model, boot/recovery and
cleanup, while retaining each backend's native transaction and ownership proof.
Do not claim a measured performance advantage: no comparative benchmark was run.

Primary research: [MikroORM/PGlite](https://mikro-orm.io/docs/usage-with-pglite),
[MikroORM/sql.js](https://mikro-orm.io/docs/usage-with-sql-js),
[PGlite filesystems](https://pglite.dev/docs/filesystems),
[IndexedDB](https://w3c.github.io/IndexedDB/),
[Web Locks](https://w3c.github.io/web-locks/),
[Storage Standard](https://storage.spec.whatwg.org/), and
[PostgreSQL version policy](https://www.postgresql.org/support/versioning/).
PGlite's explicit `syncToFs()` can provide an additional persistence barrier;
its source-level transaction flush caveat is not proof that PGlite is unusable.
It remains a reasonable future choice for a consumer already needing browser SQL.

**IN:** one Window/realm per origin/storage-partition/database/domain; bounded
canonical head, immutable originals/receipts and disabled state; useful hot
updates and restart reconstruction; shared private durable engine; installed
browser consumer and the existing Linux Electron 45.5.0 renderer cohort; explicit
storage policy; documentation and native regression.

**OUT:** cross-device/server synchronization, business data storage, multiple
serving tabs for one domain, automatic leader election, SharedWorker/RPC host,
new registry/resolver/grant store, service-worker background execution, arbitrary
plugin isolation, native Desktop main-process database, all-OS Desktop claims,
Runtime/Custody Keeper, unrelated product implementation and fleet migrations.
A frozen tab is not dead. A destroyed realm is a native ownership boundary, not
proof that remote effects or escaped work in other realms have completed.

### 15.2 Public API and retained compatibility

- `openBrowserAuthorityStore({ databaseName, persistence? })` creates an owned
  connection. `persistence` defaults to `required`; explicit `best-effort` permits
  browser eviction risk. The store reports the actual observed persistence mode.
  That report is the actual observation at opening, not continuous monitoring.
  It never requests a browser permission automatically and never falls back to
  memory. Applications may call `navigator.storage.persist()` in their own UX.
- `store.create({ domainId, incarnation, initial, history })` is an explicit
  first-creation operation. Existing identity is refused. `store.openExisting`
  requires the retained record and identical immutable creation descriptor and
  lifetime limits. Missing state is refused, never reset to initial A. A caller
  must not turn every reopen error into create; full user-cleared origin data
  cannot be detected by a marker in that same origin.
- The returned session has the established attach/inspect/original/reconcile,
  setEnabled/invalidateBasis and close/retryCleanup facade. Candidate code is
  reconstructed through the existing preparation port from the committed
  descriptor. JavaScript stacks, business data and artifact availability are
  not persisted by LMU.
- One deterministic exclusive Web Lock is held for the complete domain session.
  Busy contenders get a typed refusal without an indefinite queue. There is no
  timeout, heartbeat or `steal` takeover. Different domains can work concurrently.
- Close completes only after runtime work, bootstrap custody, real storage calls,
  original publication recovery, durable release and actual Web Lock request
  settlement. Explicit cleanup debt retains the original owner and lock.
- No existing PostgreSQL public type or v1 durable JSON record changes meaning.
  Optional peers stay optional and isolated to `/postgres`. New browser exports
  contain no Node or ORM types; ordinary portable compilation remains ES-only.
  The new package candidate is 0.5.0; already-published 0.4.0 remains immutable.

### 15.3 Native commit and recovery rules

One short readwrite transaction owns get, synchronous validated transition and
put. It requests `durability: strict`; transaction `complete` is the successful
boundary, not request success or return from `commit()`. No external await,
preparation, cleanup or user callback executes inside the transaction. Head and
receipt are one atomic aggregate. Abort/error is retained until the actual
transaction terminates. Strict durability is a browser hint, not an absolute
power-loss guarantee. Persistent mode protects against automatic eviction;
explicit user deletion and origin/partition changes remain outside that promise.

The shared synchronous authority projection is usable only under the exclusive
claim. Every mutation closes admission before dispatch. An individual mutation
token clears only after its canonical observation; older readback never replaces
a newer revision. Unknown outcomes preserve original request binding, calls and
cleanup custody. Recovery joins physical calls, observes the original aggregate
and fences old epochs before reopening admission. A connection/version change
invalidates serving for all active and opening sessions, including late open and
attachment completions, and prevents new sessions on that store. A private
reconnect may only open an existing v1 schema for recovery/close; it cannot re-admit
a sealed runtime or initialize missing history. A storage failure cannot silently
clear ownership or create replacement history. Unavailable storage may require
explicit page restart after cleanup rather than inventing a successful close.
Normal application/schema replacement first closes all sessions and the store.

### 15.4 Implementation slices and estimates

| Slice | Owned changes | Estimated changed LOC | Complexity / reliability / confidence (1–10) |
| --- | --- | --- | --- |
| Shared durable engine | Portable state/UTF-8 accounting, pure transitions, persistence/claim ports, authority session and boot/close reuse; preserve PG record | 650–850 mostly moved; 100–200 new | 7 / 9 / 8 |
| Browser native binding | IDB terminal transaction transport, schema/open policy, Web Lock claim and store composition | 300–500 new | 7 / 9 / 8 |
| Installed native proof | Packed isolated browser consumer, real ownership/restart/failure schedules, typed consumer and reuse in the selected Linux Electron renderer | 700–1100 new | 8 / 9 / 8 |
| Documentation and ownership | ADR, usage, policy, exports, FMS/coverage/topology and release candidate | 200–350 | 4 / 9 / 9 |

These are planning estimates, not delivered counts or a probability of success.
Avoid a general public storage framework. Extract only semantics already shared
by two concrete bindings. The selected adapters own native connection lifecycle;
application domain/candidate preparation and GM/EF boundaries remain unchanged.

### 15.5 Acceptance and review gates

1. Strict root ES-only, browser ES+DOM without Node/ORM and installed declarations;
   ordinary import inventory cannot reach either native adapter.
2. Installed Chromium: held useful A invocation, publish/useful B, original A
   result and exact listener release; foreign sentinel remains. Failed C cleans
   the original owner and leaves B canonical.
3. Two same-origin pages: one owner, explicit contention, independent domain
   useful; cleanup debt retains the lock until the original explicit retry.
4. Real realm destruction and persistent-profile browser restart reconstruct
   committed B and disabled state; history/byte budgets and generation anti-reuse
   survive. Guard cases use spare capacity so one limit cannot mask another.
5. Native transaction abort/connection disruption and delayed observations:
   preparation starts only after reservation completion; no premature admission,
   false publication receipt, old-head rollback or fabricated close success.
   Actual versionchange seals every session, retains the lock during cleanup
   debt, and refuses late/new sessions. Explicit database.close does not generate
   a close event, so versionchange seals directly. The persistent restart case
   uses a real browser grant; fresh false-observed persistence tests typed refusal.
6. Exact historical request/receipt remains detached and stable after newer
   generations. Reopen missing state refuses; explicit create cannot overwrite.
7. Failed initial attachment, close during boot, repeated attach and cleanup debt
   retain one original custody owner and the real native claim.
8. Existing 19-case PostgreSQL Host suite, ordinary/signed/GM/native regressions
   and both exact Node CI runtimes remain mandatory. A queue or skipped job is not
   PASS; independent work continues while those gates run.
9. Independent plan/source/native-oracle reviews, fix material findings, publish
   each coordinated commit, exact-head checks, then the already-authorized merge
   through the existing owner route without changing protection or assigning a
   reviewer. Verify resulting main. Release uses the established separate trusted
   publication workflow; source merge is not npm publication.

Desktop renderer reuse requires a stable standard secure origin and persistent
partition. A bounded companion test reuses the installed browser worker and useful
ownership cases in the existing Linux Electron 45.5.0/Xvfb cohort, including an
actual application restart. It introduces no second adapter, SQL engine or
main-process authority. Support is claimed only after that exact Electron profile
executes, never inferred from Chromium or extended to every Desktop OS.

### 15.6 Live delivery record

Independent plan review accepted the storage choice and bounded scope. Its three
corrections are incorporated: store-wide connection-loss invalidation, actual
versionchange/late-open evidence and a real observed persistence grant. Shared
extraction and native fixture work are running in parallel. The selected source
implementation was pushed as `299dcc3c5054354761279fb85a61eccbeb39aa72` in
[PR #74](https://github.com/agent-teams-ai/live-module-updates/pull/74). Local strict
root/portable/browser/tools/tests compilation, stock typed production quality,
source boundary/scope checks, Docs Protocol and the packed ordinary/Resources
consumer passed. A local quality-isolation test could not install from its
separate offline cache; its mandatory CI gate remains unchanged. The pinned
Chromium download returned CDN 403 locally, so native evidence must come from the
existing CI route, not a substituted browser. No new browser native PASS, source merge or public
0.5.0 publication is claimed at this planning checkpoint. Review corrections and
actual execution receipts will be appended here as they occur.

### 15.7 First source execution and retained correction

Source `299dcc3c5054354761279fb85a61eccbeb39aa72` ran in
[49036366115](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49036366115).
Node24/job `150832176318` and Node26/job `150832176364` each passed 156/158
reported tests. Both **failed** the overall native campaign. The installed
PostgreSQL Host's unchanged 19-case census passed in 33.013s and 31.773s,
respectively. Source compiler, stock typed quality and the quality-isolation
checks also passed there; this does not label the whole workflow successful.

The two failures were the composed and signed-composed package installations:
the maintained reference manifest still requested LMU 0.4.0 while the actual
new artifact is 0.5.0. Offline npm correctly refused the unsatisfied binding.
Update that current authored manifest to the exact candidate version, preserving
offline installation, byte checks and all sealed historical inputs. The new
browser and Electron suites were not yet in this source; their native results
require a later combined candidate.

Independent browser oracle review corrected four pre-execution findings:
original publication is actually retried after an aborted write; persistent
storage must be granted before the real browser restart; historical B receipt
must remain unchanged after a newer committed C; and refused identity reuse must
be observed through fresh canonical records. The original first-publication
Promise is read again in the renderer after recovery, rather than rechecking a
previously serialized copy. No production semantics were weakened to fit tests.

The combined native fixture now requires **19 Chromium + 7 reused Electron
renderer rows**. The latter has a separate 180-second test and evidence directory,
real sandboxed BrowserWindows, a persistent partition and original child exit
before application restart. Independent source/oracle reviews closed their
material findings. Local packing and offline installation of the browser consumer
succeeded, but its isolated compiler hit the existing 60-second process limit
while this environment was responding slowly. This is not a consumer-compile or
native PASS; the bound and all mandatory CI assertions remain unchanged.
The final strict tests project and stock 200-rule typed lint passed for all nine
new browser/Electron files. The isolated Electron main/preload compiler also
passed against the exact official declarations. Those source checks do not
replace the outstanding native executions.

### 15.8 First combined native execution and fixture correction

Combined source `56e550ec6f03263b341aee8d4c5c678d7d22e395` ran in
[49037694140](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49037694140).
Node24/job `150836428504` and Node26/job `150836428453` each reported **163 tests,
161 passed, two failed**. Both overall campaigns failed. The previous composed
installation failures are resolved; the unchanged installed PostgreSQL Host
passed in 37.720s and 31.937s. Existing native Desktop execution also passed.
Neither new suite reached its complete 19/7-case census: its setup failures must
not be presented as authority or restart qualification.

The Electron fixture created a hidden native BrowserWindow, waited for its
Playwright Page, and only then attempted its first navigation. Without that
navigation Electron had not materialized the renderer. The correction performs
the initial native `loadURL("about:blank")` before waiting for the Page, matching
the already passing Desktop fixture. The instrumented secure-origin navigation
still follows, with unchanged sandbox, origin, partition and time bounds.
Independent review and the stock typed lint passed for this two-line correction;
another native execution remains required.

The Chromium fixture granted a DevTools permission override and detached the
session before requesting persistence. More fundamentally, an override is not a
stored browser permission: native `persist()` requests a permission and
`persisted()` reads its status. The headless shell does not implement the full
browser profile's durable permission store. Simply moving the detach or
reapplying an override after restart would not prove the planned persistent
profile. The correction therefore provisions the actual pinned full Chromium
profile and its native stored permission, retains the fresh-profile refusal,
and requires an unmodified native observation after a complete browser restart.
The one-time test input is the exact origin's `CONTENT_SETTING_ALLOW=1` in
`Default/Preferences` under `profile.content_settings.exceptions.durable_storage`,
written only after the original browser closes. The result retains the setting
and before/after file digests. Chromium's permission and storage APIs are not
replaced, and the later durable restart neither rewrites the profile nor grants a
DevTools override. This qualifies a provisioned persistent origin, not Chrome's
user-facing permission-grant heuristics.
The exact native inputs follow Chromium 159's
[permission registration](https://github.com/chromium/chromium/blob/159.0.8154.6/components/content_settings/core/browser/content_settings_registry.cc),
[preference-name mapping](https://github.com/chromium/chromium/blob/159.0.8154.6/components/content_settings/core/browser/website_settings_info.cc)
and [origin scope](https://github.com/chromium/chromium/blob/159.0.8154.6/components/content_settings/core/browser/host_content_settings_map.cc).
No JavaScript StorageManager replacement, production fallback, shortened census
or relaxed assertion is permitted. That corrected native result is still pending.

Release review also found that the existing workflow compared registry bytes to
its own newly packed archive, without comparing that archive to native CI's
installed inputs. The prepare phase now downloads the successful exact-main run's
two existing evidence artifacts and requires source, Node version, root lock,
SHA-256, integrity and actual archive bytes to match the Browser, Electron and
PostgreSQL Host inputs before publication. This adds no runtime matrix, secret,
dependency or repeated native campaign. The six archived inputs from the failed
combined run were compared and all have SHA-256
`5e954ab31632ae7b559511cf00463feefb3bfc02728c472a9d98fda1bc5c053b`;
that establishes cross-runtime packing equality only, not a native PASS.

### 15.9 First complete browser receipt and remaining native corrections

Corrected source `22586da65e1697274d4ff8292bd15c46b84b069e` ran in
[49038932353](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49038932353).
Node26/job `150840511192` reports **162/163 passed**, including the first complete
**19-case installed Chromium PASS** in 11.881s. Node24/job `150840511083` reports
**161/163 passed**. Both aggregate campaigns still failed. The local isolated
consumer compiler limitation is now covered by actual offline installed-consumer
compilation in both CI runtimes, with unchanged strictness and process bounds.

The Node26 artifact `16643688524` was downloaded and its ZIP SHA-256 checked as
`4735fd9e430dfa0bdd09eb0c3fceefac1d2ea5984fb8ce71d55e4542252c93ca`.
Its `browser-host/native-results.json` has `complete: true`, all 19 rows passed,
full Chromium 159.0.8154.6/revision 1255 across three real launches, the one-time
native profile grant receipt and the installed archive identity
`5e954ab31632ae7b559511cf00463feefb3bfc02728c472a9d98fda1bc5c053b`.
This is a browser receipt, not an Electron, aggregate workflow, merge or release
receipt.

Node24 reached the last browser case but immediately queried Web Locks after
closing both owner pages, before the browser service had processed release.
The corrected assertion uses the existing bounded observation helper to wait
for the real held-lock query to become empty. The two prior retained claims,
actual page destruction, exact empty result and failure on timeout are unchanged.
Elapsed time itself is never accepted as release evidence.

Electron now creates its renderer and passed the secure-origin, sandbox,
context-isolation, no-exposed-Node and persistent-partition checks. The first
application process then observed `persist() === true` but `persisted() === false`.
Electron serializes the check callback's requesting URL through `GURL.spec()`,
whereas the fixture compared it directly to JavaScript's `URL.origin`. The request
callback already normalized the same origin. Both callbacks now use the same
exact-origin predicate, rejecting unparseable and foreign URLs, and retain native
permission observations in the already bounded process output. The actual
artifact shows one original process exiting cleanly, so no application restart
or seven-case Electron PASS is claimed for this failed attempt.
The native contract is visible in Electron 45.5.0's
[permission manager](https://github.com/electron/electron/blob/v45.5.0/shell/browser/electron_permission_manager.cc)
and [GURL conversion](https://github.com/electron/electron/blob/v45.5.0/shell/common/gin_converters/gurl_converter.h).

Independent review and typed lint passed for both corrections. The isolated
Electron main/preload compiler passed against the same official declarations
(184 inputs); its new main output SHA-256 is
`fbe3b7297efbdbb49ccb981cf171052fd8fd8847a01830077dbc61c6ea0231be`.
The next exact-source native campaign must still complete both runtimes and the
complete browser/Electron/PostgreSQL censuses before merge or publication.

### 15.10 Both browser profiles pass; original Electron process cleanup correction

Source `2690705c83ccb5523eb9bfa5e2d9cae353656698` ran in
[49040413756](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49040413756).
Node24/job `150845295873` and Node26/job `150845295877` each report **162/163
passed**. The complete 19-case browser census passed on both, in 10.483s and
10.973s; the unchanged 19-case PostgreSQL Host also passed, in 32.459s and
32.029s. Both overall campaigns still failed because final Electron fixture
cleanup queried `ElectronApplication.process()` again after Playwright had
disposed that application wrapper. The two reported errors came from final
cleanup of the already-closed original applications; this is not yet a complete
Electron or aggregate PASS.

The runner now retains the real `ChildProcess` when it first acquires each
application. Repeated cleanup observes that same original child and joins its
original exit Promise, retaining the exact PID and the required
`{ code: 0, signal: null }` result. It does not reconstruct process identity from a
disposed wrapper, suppress an exception or assume release after a timeout.
Independent review, typed lint and whitespace checks passed. Main/preload and the
published runtime sources did not change. Both native runtime campaigns remain
mandatory on the next source before delivery is declared complete.

The remaining post-test Foundation gates were also executed locally instead of
waiting for the next complete native campaign. Dependency ownership and registry
mode passed. Full architecture checking found a non-literal browser URL import
inside the Node fixture's page callback. The maintained HTML module entry now
imports the real worker through its existing literal URL and exposes that same
command before the ready signal; the page callback validates and calls this
fixture control port. Installed bytes, native storage operations and architectural
policy are unchanged. Foundation full coverage then passed with zero diagnostics,
including source dependencies, coverage and suppression governance. Independent
review and typed lint of both modified fixture files also passed.

### 15.11 Complete browser, Electron and PostgreSQL source qualification

On 2026-12-13 (Europe/Kiev), source
[`c14149f3c01b09ef7e3c8d317d44a8284bc1b550`](https://github.com/agent-teams-ai/live-module-updates/commit/c14149f3c01b09ef7e3c8d317d44a8284bc1b550)
completed [native run 49041708442](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49041708442)
successfully, including the final aggregate gate `150851626976`.
The earlier failures in sections 15.7–15.10 remain failed historical attempts.

| Executed receipt | Node 24.22.3 | Node 26.12.1 |
| --- | --- | --- |
| Native job | `150849476315` | `150849476351` |
| Complete test census | 163/163; zero failed, cancelled or skipped | 163/163; zero failed, cancelled or skipped |
| Installed Chromium Host | 19/19; 9.912s | 19/19; 12.796s |
| Installed Electron renderer Host | 7/7; 8.794s | 7/7; 9.695s |
| Unchanged installed PostgreSQL Host | 19/19; 33.164s | 19/19; 36.389s |
| Native evidence artifact | `16645452700` | `16646240234` |
| Downloaded ZIP SHA-256 | `ec95fe96a26dfe58343bf87d9854384956d71a7e931f0a196a096db29ab38cec` | `9daded0fee1f575a93cc8e1c3951baaa58067c90d4bc8420a432a00caaf3f2d4` |

Both native jobs also passed the actual post-test Foundation 4.0.3 full check
with zero diagnostics, including source dependencies, source coverage and
suppression governance, followed by DEV_ONLY and REGISTRY assertions.
[Packed qualification 49041708459](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49041708459)
and [admission 49041708612](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49041708612)
also succeeded on this source. Admission retains its repository-onboarding
meaning; it is not a claim of completed ordinary Central qualification.

The downloaded artifacts were independently read and their ZIP digests verified.
Both `browser-host/native-results.json` records have `complete: true` and all
19 rows passed with real Chromium 159.0.8154.6, Playwright 1.65.1/revision 1255
and three actual profile launches. Both Electron records have `complete: true`
and all seven reused rows passed. Their two original application processes
(`6530` then `6907` on Node24; `6813` then `7120` on Node26) exited with code zero
and no signal, preserving each profile's same storage path and persistent
partition across application restart. The renderer had a secure origin, native
sandbox and context isolation, with no exposed Node API. Electron 45.5.0 embeds
Node 24.22.3 and Chromium 156.0.8078.109 in both outer runner profiles; the Node26
job does not imply an Electron build embedding Node26.

Each PostgreSQL artifact retains its 13 authority rows plus six process rows,
all passed, against server version `190000` / PostgreSQL 19.0. For all six
Browser/Electron/PostgreSQL installations, the actual package bytes have
SHA-256 `5e954ab31632ae7b559511cf00463feefb3bfc02728c472a9d98fda1bc5c053b`
and integrity `sha512-HdeUN2k5XNC8SmD3PcRktOtkm1UlwKjf0sggrywDjtejzoy3l0nj1o08SVPuH1fqRfjAGgsc2H63iZd1eK+P/Q==`.
Each identity binds the exact source, selected outer Node and root lock digest
`1e157db2eae7997e8847ffd0dde21a03d7a2690d1637adf9946aef035c9467d1`.
These archive identities belong to this source checkpoint; later README changes
require their own final artifact qualification rather than reusing this hash.

Independent final source and release-chain review found no remaining material
issue within the selected profiles. Browser/SQL exclusion and transactions remain
native, while validation, original transitions, recovery, preparation and Host
boot/close share the private durable implementation. No protection or native
assertion was relaxed to obtain these results.

The resulting support claim is the selected Chromium profile and Linux x64
Electron renderer with a stable secure origin and persistent partition. It does
not extend to every browser or OS, multiple serving realms for one domain,
cross-device synchronization, an Electron main-process database, product
adoption or absolute power-loss durability. The Chromium grant receipt qualifies
the provisioned persistent origin, not user-facing grant heuristics.

[PR #74](https://github.com/agent-teams-ai/live-module-updates/pull/74) owns final
documentation, exact-head requirements, maintainer exception verification and
merge. Its resulting-main push and the manual npm release are separate delivery
receipts. Version 0.4.0's completed public release remains recorded in
[status](../status.md); this source qualification does not itself publish 0.5.0.

### 15.12 Merged delivery and actual-main qualification

PR #74 merged as
[`99fd3611476a6a07a5c7cde29b25e45e7a92b3d1`](https://github.com/agent-teams-ai/live-module-updates/commit/99fd3611476a6a07a5c7cde29b25e45e7a92b3d1).
Its tree `e8c4d6d3dcd0a3a94a34e14181c64e82b9dc5700` is identical to the reviewed
PR head `f05dc0947f586bc30c327cd511498fbda07dc0cd`. The actual-main **push**
[native run 49043654351](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49043654351)
succeeded on both exact Node runtimes; this is a separate executed receipt from
the earlier candidate and PR-head runs.

| Actual-main receipt | Node 24.22.3 | Node 26.12.1 |
| --- | --- | --- |
| Native job | `150855813661` | `150855813648` |
| Complete test census | 163/163; zero failed, cancelled or skipped | 163/163; zero failed, cancelled or skipped |
| Installed Browser / Electron / PostgreSQL cases | 19 / 7 / 19, all passed | 19 / 7 / 19, all passed |
| Native artifact | `16646064280` | `16646640741` |
| Downloaded ZIP SHA-256 | `65ffd2cb6813b4998b7d1a7d5ead35568cc5777eb5053388159bf80cdf218a95` | `f493d939b054bcca93749426b596874cc1fad628dbc0cb9fec87144ecc09ed15` |

Aggregate job `150858160108`, both complete Foundation checks,
[packed qualification 49043654306](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49043654306)
and [admission 49043654641](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49043654641)
also succeeded. Downloaded Browser/Electron/PostgreSQL inputs bind this source,
their selected runtime and root lock; all six installed archives have SHA-256
`9f1b4db3885e74779d0b534903d770c271024576055ff74797fba33f1fba4465`.
The README changed after the earlier checkpoint, so this final package digest
intentionally differs from section 15.11. The existing PR records the checked
maintainer review exception, exact-head gates and complete resulting-main receipt.

On the 2026-12-13 continuation, main still named this commit, PR #74 had no new
inline review findings and no release dispatch was present on this source.
Source delivery is complete; publication still uses its separate manual route.
The owner's instruction is to finish any remaining code/E2E without waiting for
interactive GitHub authentication. No release-trigger or protection change is
part of that instruction.

### 15.13 Late lifecycle acceptance completion

Two independent source audits found no material runtime defect, but identified
one bounded evidence gap against sections 15.3 and 15.5: the native campaign
exercised already-attached owners in separate stores, without directly executing
loss during acquisition/initial attachment or two owners of one store. Retain
the earlier passed 19-row census; it does not by itself prove these schedules.

Reuse the installed Browser worker, native transaction terminal hold, actual
aborted schema upgrade and original preparation/cleanup controls. Add exactly
three Browser cases:

1. Hold a committed creation's original terminal delivery, trigger native
   versionchange, then release it. Creation must refuse `storage-unavailable`,
   return no session, perform no preparation and release the real Web Lock.
   A fresh store must reopen the existing immutable record without resetting it.
2. Hold original initial preparation through native versionchange. Late attach
   and reattach must refuse; cleanup debt retains the original bootstrap owner,
   listener and Web Lock until explicit retry completes. Fresh-store reopen must
   remain useful afterward.
3. Put two domains on one store/connection. Versionchange must seal both, refuse
   new sessions and preserve each native claim until that domain's original
   cleanup finishes. Releasing one must not release the other.

The integration owner changes only the existing `tests/module/browser-host-*`
worker/campaign, two focused test modules and this plan/status navigation. The
existing command helpers move to `browser-host-commands.ts`; the three new
schedules live in `browser-host-versionchange-cases.ts` to preserve the stock
500-line limit without weakening it. One extra sibling handle is enough; no
generic fixture registry, public API,
storage engine, runtime dependency, release workflow or product changes are
needed. Existing Chromium 19, Electron seven and PostgreSQL 19 cases remain.
The native Browser census becomes 22 only after all three new schedules pass.

Estimate: **0 production LOC**, **100–180 new test/fixture LOC**, plus moving
existing test helpers and a bounded documentation update; complexity **4/10**, expected reliability for this selected
scope **9/10**, confidence **9/10**. The main uncertainty is native event ordering;
the discriminating tests wait for actual transaction/owner observations, never
accept elapsed time as release. Strict compilation, stock typed quality and
independent oracle review precede the existing two-runtime native, packed,
Docs/admission and identity gates. Exact-head merge and resulting-main execution
remain required. A failed schedule requires causal diagnosis, not weaker
assertions or an unchanged rerun. Final execution receipts belong to the same
delivery PR; publication remains independent.

The late-lifecycle stage `0c88e1e20c5ce2495101d1fa395403a77d814a5a` completed
[native run 49110793563](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49110793563)
successfully: Node24 job `151069939479`, Node26 job `151069939526` and aggregate
`151071639282`. Each runtime passed **163/163**, including **22 Browser / seven
Electron / 19 PostgreSQL** cases, with zero failed, cancelled or skipped tests
and all post-test Foundation gates passed. Both downloaded artifacts were read
independently; the three new rows retain actual terminal/claim, bootstrap-debt
and per-domain release evidence. Artifact `16674534817` has ZIP SHA-256
`3ed3a0fec0e1c94d0b4c767f9ef84ba32f25ebba9c27a9e67214db439ab1e81c`;
artifact `16674913298` has ZIP SHA-256
`3f423cb2c60af4dd46283e13a853471dad594bb8ec860528d7f833953f2f6ef2`.
The package bytes are unchanged from section 15.12. This stage closes the three
native schedules on the earlier ORM cohort; the patch update below still needs
its own exact-source qualification. [PR #75](https://github.com/agent-teams-ai/live-module-updates/pull/75)
owns the combined final-head, merge and resulting-main receipts.

### 15.14 Current stable MikroORM patch cohort

The owner's freshness check on 2026-12-13 found stable
[MikroORM 7.2.14](https://github.com/mikro-orm/mikro-orm/releases/tag/v7.2.14),
published at 2026-12-12 21:45:47 UTC. PostgreSQL still lists **19.0** as its current
stable server minor. Keep that server profile and qualify the matched ORM patch
in PR #75. The late-lifecycle stage at `0c88e1e20c5ce2495101d1fa395403a77d814a5a`
uses 7.2.13; its results are not evidence for the new dependency cohort.

Published registry metadata for `@mikro-orm/postgresql@7.2.14` requires core
7.2.14 and depends on SQL 7.2.14. Its distribution integrity is
`sha512-8CspgMS3VBJyzwesnux2Mn1dxY+ANgvGhroP2EIktAnd4jFuG2QX6JiFD87PQFXBiJN7hdnXCda+itB+V9q3oQ==`.
Use actual published packages and a package-manager-generated lock, not the
source tag's stale peer field. Upstream describes bug fixes and type-performance
changes without a declared public breaking change; compatibility still needs
LMU's exact-source native execution.

The bounded update owns matching development/optional-peer pins, the root lock,
the existing development declaration patch only if still needed, installed
PostgreSQL fixture version assertions/identity and maintained usage/ownership
navigation. Keep installed consumer peers unpatched and all strict peer,
compiler and native PostgreSQL checks. Published 0.4.0 and sealed historical
inputs retain 7.2.13. No schema, public API, stored record, server or deployed
database migration is involved. Changed package metadata requires a new archive
digest and native receipts before the existing authorized merge.

The package manager records release-age exceptions for only the three exact
7.2.14 ORM packages selected by this explicit freshness request; global release-age
policy remains unchanged. Unpatched 7.2.14 still reports the same two strict
`CleanTypeConfig` declaration errors. Retain the byte-identical development-only
type correction under the new exact version instead of changing compiler
strictness or shipping patched runtime peers to the installed consumer.

## 16. Long-running history, cross-platform qualification and adoption audit (2026-12-13)

Owner scope: design a practical bounded-history successor, record (do not implement)
multi-tab serving, execute additional real browser/desktop profiles, and audit
integration ergonomics before touching any product. This is a new LMU-only
increment. No Runtime/Custody Keeper, EF, GM or product implementation,
deployment, release permission, database migration or second resolver is
authorized here. Keep one npm package and its optional native entries.

### 16.1 Selected direction — reuse revision compaction, not a new epoch service

The 2026-12-13 follow-up asks for concrete reusable implementations rather
than another home-grown history framework. This supersedes the initial
production-era proposal in section 16.1 (retained in commit
`3ab0aaea06edddf2fe4ea2385c56106bb7671039` and the HIST-2 reference).
HIST-2 remains a qualified TEST fallback, not the chosen production feature.
Keep the existing ownership epoch for native fencing: that is a different
mechanism and is not replaced by history compaction.

**Evidence from the current source.** The shared `DomainState` already owns
a transactionally incremented `revision`, a separate `basisRevision`, head,
owner epoch, and original receipts. `reserveOriginal` increments the revision
even for an attempt that never becomes the committed head. The ordinary
`UpdateRequest` currently contains only caller-supplied attemptId/candidate;
`startUpdate` obtains a fresh baseline internally. The in-memory attempt map
and invocation usedIdentities set are lifetime-bounded, and the Host retains
its reconciliation-handle map. A failed read/planning/preparation-open can
create an in-memory attempt before a durable reservation. Merely trimming
originals, or comparing only the head revision, does not solve these facts.

#### Ready-to-use implementations considered

| Existing implementation / source | What actually exists | Decision for LMU |
| --- | --- | --- |
| [etcd revision compaction](https://etcd.io/docs/v3.5/op-guide/maintenance/) | Count/time history compaction with an explicit compacted-revision error; transactional KV primitives | Best direct semantic reference; not an embeddable TypeScript browser/PG adapter. Running another server duplicates our storage/authority. Compaction alone does not deduplicate arbitrary new commands. |
| [Redis Streams XADD](https://redis.io/docs/latest/commands/xadd/) / [XTRIM](https://redis.io/docs/latest/commands/xtrim/) | Ordered IDs, reject non-increasing explicit IDs, trim by count/ID; recent producer-id deduplication is bounded | Ready log implementation, not portable to existing IndexedDB or atomic with the current PG head. Do not add Redis, a stream mirror, or a separate broker. |
| [DBOS workflow runtime](https://docs.dbos.dev/typescript/tutorials/workflow-tutorial) / [retention](https://docs.dbos.dev/production/retention/) | Workflow identities, step checkpointing, completed-history GC | A different durable execution model. Workflow retention is not the lifetime of live module/resource custody. Do not import a workflow runtime for a small journal. |
| [Temporal Continue-As-New](https://docs.temporal.io/develop/typescript/workflows/continue-as-new) | Actual history rotation with a new workflow run | Replaces execution model and needs Temporal infrastructure; not appropriate for one live realm or browser. |
| [PostgreSQL sequence](https://www.postgresql.org/docs/current/functions-sequence.html) | Atomic allocation, non-rollback sequence advance | Native sequence is available, but not portable and does not atomically bind intent to current JSON state. Reuse the counter already present inside each adapter transaction. |
| [idb transaction completion](https://github.com/jakearchibald/idb#txdone) | Promise wrapper for actual IndexedDB transaction completion | Useful for a new IDB consumer, not a new retention implementation. LMU already implements and qualifies this primitive; no replacement dependency. |

The narrower application protocol still needs a proof: deleting the only
record of an arbitrary opaque ID makes it impossible to distinguish a replay
from a fresh ID. No LRU/TTL cache, SQL DELETE, queue, CRDT, or transaction
wrapper can restore that information. The selected solution is a monotone
compare-and-reserve admission contract and bounded receipt reclamation using
the existing native transactions. Do not implement distributed consensus,
a second journal, timestamp-based leadership, or an unbounded tombstone
table.

#### Smallest implementation candidate and discriminating spike

1. Use one stable installation/incarnation and the **existing durable
   mutation revision** as the new-intent precondition. Capture the immutable
   intent once (candidate closure and contract, original token, scoped
   attempt and physical generation identities). Reuse the existing decimal
   revision validation/increment and binding functions. No new sequence
   service or history-epoch clock. An explicitly replanned request after a
   conflict is a NEW operation; a retry never reads a fresh revision and
   silently rebinds its old token. Keep artifact/version identity separate
   from physical generation and business-effect idempotency.
2. For the first durable profile, serialize **admission of new updates** per
   domain (not user invocations). Atomically consume the expected revision
   and reserve the exact original plus terminal capacity BEFORE external
   preparation. At the persistence boundary, a retained matching original
   wins over the stale-revision check; a different payload is refused.
   The selected public Host keeps `startUpdate` synchronous: exact replay
   joins a still-indexed local handle only. After local custody is reclaimed
   or the process restarts, use `session.original(attemptId)` to observe the
   retained durable result; a stale submission refuses before preparation,
   even while its durable receipt remains known. An evicted old token cannot
   be admitted. A future/unissued or malformed token is not accepted as a
   fresh command. The selected narrow API may have an async durable submission
   seam, with the same underlying ordinary update runtime. Do not add a
   second updater or force every product to implement a two-phase protocol.
3. Prove the pre-reservation failure boundary in a small source spike:
   current ordinary startUpdate can retain failed attempts before durable
   preparation reserves them. Decide whether to consume the durable revision
   before ordinary registration, or keep a bounded exact current-token
   refusal until that token is durably invalidated. Explicitly settle a
   reserved-but-never-prepared original without fabricating a publication
   receipt. If the spike cannot keep this narrow, stop and compare the
   existing explicit HIST-2 maintenance path instead of silently weakening
   replay semantics. Preserve ordinary root finite/arbitrary-ID consumers;
   a durable-profile breaking change is acceptable if narrowly documented.
4. Use bounded **recent terminal receipts** as the first retention policy:
   keep the configured count/byte window, reclaim only eligible oldest
   originals and preserve unresolved receipts, the active generation
   descriptor, native custody and all cleanup/authority obligations.
   A high-water cutoff is monotonic and durable. After compaction an old
   lookup reports outside-retention/unknown, never a fabricated rejection
   or evidence that a never-admitted gap once executed. Do not promise a
   wall-clock retention interval or an eternal receipt; do not let adjustable
   browser time authorize replay. Backpressure new updates if the protected
   window/debt prevents freeing enough capacity. No periodic worker is
   required: compact at existing safe update/management boundaries.
5. Reclaim ordinary attempt/handle and used-generation indices only after
   the applicable original authority and actual resource flights end.
   Keep the current generation owner even if its receipt is eligible.
   Preserve the existing handle's immutable observations and make a
   detached old handle incapable of triggering preparation or new effects.
   Avoid replacing the removed map with a second unbounded identity set.
   If the underlying retained-attempt predicate is insufficient, refine
   that predicate once, in the common coordinator. Use the existing
   generation close/forget mechanism; never reset the invocation runtime
   simply to reclaim records.
6. Persist compaction and its cutoff with the canonical aggregate in the
   same PG/IDB mutation transaction. On unknown commit acknowledgement,
   reuse the existing reconciliation/readback path and compare monotonic
   revisions; do not repeat an effect or trust an older projection. A real
   successful compaction should not rebuild the currently selected module.
   Current AuthoritySession closes *new* admission during uncertain native
   calls; do not claim literally zero interruption during commit/readback.
   Existing admitted invocations must remain valid. Measure admission pause
   and avoid changing it merely to prove a stronger availability claim.
7. Deliberately handle legacy v1 state and caller IDs. New-format IDs must
   have a disjoint, validated namespace scoped to the installation; old
   caller-chosen IDs must never become valid fresh IDs after migration.
   An explicit idle conversion or explicit incompatibility refusal is
   preferable to silently reinterpreting records. Preserve existing head,
   enabled state, legacy originals and limits until authorized retention
   permits removal. Ensure old writers cannot consume new-format state.
   No migration of any deployed product is authorized in this plan.

**Acceptance discriminator:** use a tiny bounded journal for at least 100
attempts, many times its configured capacity, including failed/incompatible
and interrupted attempts; observe bounded persisted bytes, ordinary attempt
map, generation identities and Host handle map, with the exact current
native owner still useful. Include exact duplicate/mismatched/stale/future
intent, retry after cutoff/restart, current-generation receipt expiry, a
failed pre-reservation step, held A work, cleanup debt, lost commit/readback,
compaction versus close/control, legacy rejection/conversion, and an
independent domain. Run the same semantic cases against both actual native
adapters and existing portable tests. Count owned records separately from
references deliberately retained by external callers. Retain exact native
results and review the public request boundary before choosing a schema/API.

Estimated **new** production LOC for the compact durable profile: 300–700
target, 700–1,000 contingency if the live handle/ownership separation proves
larger; 500–1,000 test LOC and 80–150 documentation LOC. Start with a
60–120 LOC discriminating spike (not an additional shipping framework).
No new storage/runtime dependency. Complexity 5–6/10; design confidence
8/10, estimate confidence 6/10, target reliability 9/10 after native E2E.
The previous 900–1,600 LOC era estimate is not the selected path. If actual
work exceeds the contingency, re-review scope and maintenance fallback,
rather than implement general epochs automatically.

### 16.2 Reuse state-sync; shared execution remains optional

Source audited: [777genius/state-sync at 0e0b11d7](https://github.com/777genius/state-sync/tree/0e0b11d7366a34c9b2532784fe701cc4e4c086a2).
The source manifests name core 1.1.0, persistence 2.0.0 and electron 1.0.0.
These are source observations, not a statement that those exact versions
are published and qualified with LMU. Confirm installed artifacts before use.

**Selected first increment: status/observation only.** Reuse
`@statesync/core.createRevisionSync` to subscribe, fetch a canonical read-only
snapshot, and apply newer state. Use its existing revision comparator and
coalescing; no second sync loop. Browser messages use the existing
`createCrossTabSync` only as invalidation hints (a minimal envelope with
revision, not a peer's canonical state), or the platform BroadcastChannel
subscriber if that is smaller. If repeated application glue needs a shared
invalidations-only adapter, add that thin adapter to state-sync rather than
to LMU. Do not ship both implementations. Electron can use existing
`@statesync/electron` broadcaster/provider/handler for snapshots through a
narrow app-owned IPC bridge; Zustand can use the existing applier. Browser
and Electron renderer with a shared persistent partition can use the same
BroadcastChannel route. Do not require IPC or Electron main placement.

A follower cannot acquire/initialize the authority merely to see state. Add
only a read-only snapshot projection using the existing store, or use the
application's existing read endpoint. Scope identity to installation/domain
and storage partition; use the canonical durable `revision` (not only head
revision, which misses disable/control changes). The current HostSnapshot
does not expose this durable counter, so expose only the needed observation
and no receipt payloads. Ephemeral serving/debt/pending-call status may
change without a durable revision; keep it owner-local or use an explicitly
separate ephemeral observation, not a fabricated durable revision. Broadcast
only after known committed state/readback; always re-fetch on wake, reconnect
or uncertain outcome. A missed notification must not grant admission.
Changing the installation or restoring stale backup needs an explicit
owner decision, not revision reset. Keep the existing Web Lock as the only
authority fence. No state-sync dependency in the ordinary LMU root, no
second persistence layer, no generic RPC or grants store.

**Confirmed source gaps and bounded upstream work.**

* State-sync's `indexed-db.ts` save, clear, and paired metadata writes resolve
  on successful individual requests rather than native transaction completion.
  This is a concrete acknowledgement defect, independently worth fixing.
  [State-sync PR #1](https://github.com/777genius/state-sync/pull/1) proposes
  one shared transaction terminal helper and abort-after-success regression
  cases. It is not yet qualified or released. LMU does not consume this
  persistence backend even after the fix.
* The generic persistence applier's incoming peer snapshot path directly
  calls the inner applier, bypassing the core revision ordering. The core
  is the correct reusable path for canonical projections. Do not use
  peer snapshots as authoritative updates. If generic persistence is
  subsequently selected, qualify monotonic asynchronous apply and error
  handling separately rather than assume a CRDT merge or durability.
* Inspect the core's start/stop and refresh coalescing boundaries: start can
  finish subscribing after stop, concurrent refresh returns before the
  queued refresh is applied, and an invalidation can be followed by a
  provider returning an older (but locally newer) revision. These require
  explicit lifecycle/freshness tests for the selected use, not a wholesale
  state-sync rewrite. For first LMU use, use one canonical snapshot provider,
  explicit mount/unmount ownership, stale UI indication and focus/reconnect
  refresh. Fix any reproducible shared engine bug upstream with focused
  tests. State-sync's inspected cross-tab tests use mocked BroadcastChannel
  and Electron tests use mocked IPC; they do not qualify native LMU.
* Electron preload's generic bridge accepts arbitrary channels. Narrow the
  exposed app bridge to the exact snapshot/invalidation channels and validate
  IPC sender/partition in the Host. No privileged general invoke proxy.
  No claim that a same-origin hostile script can be isolated by state sync.

**Deferred true multi-tab execution:** if a product needs headless operations
from multiple tabs, use one native SharedWorker owner plus existing LMU
Web Locks and [Comlink](https://github.com/GoogleChromeLabs/comlink#sharedworker)
over MessagePort for a narrow command API. SharedWorker is broadly available
in recent engines, but actual supported contexts and lifetime must be tested.
Comlink solves transport, not authority, exactly-once business effects,
recovery or queue capacity. Reconstruct the committed head before useful
serving after worker exit; do not transparently replay an interrupted
non-idempotent RPC. UI/DOM remains tab-local. Evaluate
[broadcast-channel](https://github.com/pubkey/broadcast-channel) only if
a fallback transport is necessary: its message-based leader fallback and
documented duplicate-leader possibility cannot replace native Web Locks.
Dexie/RxDB and CRDTs add storage/replication or merge models we do not need;
no replacement for the existing single writer. For Electron main-process
shared execution, qualify a separate native owner profile first. Keep
current refusal of a competing serving tab as default.

Estimates: state-sync projection integration 100–200 production LOC,
150–350 native test LOC; optional reusable state-sync transport/lifecycle
fixes 40–120 production LOC plus 100–250 tests, only on demonstrated need
(the separate IndexedDB fix is smaller). Complexity 3–4/10, confidence
8/10. Deferred SharedWorker + Comlink glue adds approximately 250–550
production and 350–700 native tests; complexity 5–6/10, confidence 7/10 until
spike. No custom generic leader election, RPC, cache or synchronization
library. No commitment to implement the deferred feature before a consumer
actually needs it.

### 16.3 Actual native portability qualification

Baseline: main `3bba8e666ad8b4a04a9e3a78b700de22df60699c` from PR #75,
[native run 49113146780](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49113146780)
passed 163/163 on each Node 24.22.3 and 26.12.1 (22 Chromium, seven Linux
Electron, 19 PostgreSQL). Maintain these exact qualification and release gates.

Use an additional installed-package campaign, **not** a new storage adapter:
Firefox on Linux, Playwright WebKit on macOS arm64 (engine evidence, not branded
Safari), Electron 45.5.0 Windows x64/macOS arm64, then macOS Intel if selected.
[Playwright browser support](https://playwright.dev/docs/browsers) explains its
patched engine builds; actual Safari/Firefox distribution claims remain
separate. Native permission behavior varies by engine
([Storage Manager](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist),
[storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)).
Exercise explicitly selected best-effort mode where a real persistent grant
is absent, observe that default-required refuses, and never fabricate a grant.
The existing Chromium native-grant/restart and Electron persistent-policy
assertions must not be weakened. For each selected engine retain actual profile,
version, installed bytes, receipt and restart evidence. Reuse existing useful
A/B overlap, refused C, same-domain contention, debt, real realm/process
restart and retained receipt/generation identity cases. Add native transaction
fault schedules where supported; report unexecuted cases separately.
Keep Windows/macOS Electron renderer sandbox, context isolation, no Node
exposure, persistent partition, exact application exit and real restart.
Use official pinned distribution checksums and platform path handling; do not
disable sandbox, gatekeeper or use a different engine as evidence. Existing
Linux proof remains unchanged. Product packaging/code signing, native
main-process DB, mobile Safari and every browser version remain separate.
Estimate 0–150 production LOC (only concrete portability defects),
200–500 test/runner LOC, 80–150 workflow/docs LOC. Complexity 5/10,
confidence 8/10 in plan, 6/10 in native fixture portability until executed.

### 16.4 First-use and integration boundary audit (no product change)

Source audit: both `/browser` and `/postgres` alias one HostSessionContract,
HostAttachOptions, HostAttachment and common durable state/transition/preparation
and recovery code. The ordinary root has no native DB/EF/GM dependency.
Use the same application `PreparationPort`, `CompatibilityPort`,
`UpdateRuntime`, original handles and Resources adapter across platforms.
There is no reason to add a second runtime wrapper, resolver, manifest registry,
grant store or ORM facade. The Host must retain its native owner, stable
installation descriptor, artifact catalogue and original handle until cleanup
is complete.

Before wide adoption close these concrete ergonomics gaps:

* PostgreSQL `store.open` currently combines first creation and reopening;
  browser explicitly distinguishes `create` / `openExisting`. Audit lost or
  restored PostgreSQL state and align explicit initialization semantics before
  assuming they are equivalent. Never recreate missing committed history.
  If a breaking API change is needed, do it before first adopters, preserve
  record compatibility and qualify lost acquisition acknowledgement.
* The server public connection has host/port/database/user/password/poolSize
  and its own pool; it is not an existing MikroORM-instance injection or generic
  TLS/schema/URI config. Validate actual deployment needs before adding only
  necessary parameters. Exact PostgreSQL 19.0 and paired MikroORM 7.2.14 peers
  are the tested cohort, not a claim for every database configuration.
* README first-use still leads to immutable 0.3 while native entries require
  newer providing versions. Provide one current installed example and a
  concise lifecycle checklist (install, explicit first creation/reopen,
  preparation/compatibility, stable facade, update/unknown/close/debt/restart).
  Keep earlier archives historical. Publish status and source support are
  separate; do not point a 0.4 consumer at an unavailable browser export.
* Existing signed EF + GM closure qualification uses a separately wired
  authority, and the new durable native tests use their own worker. Compose
  a small **isolated installed-package reference** using the public native
  store, existing verified EF handoff (Node profile), GM and Resources,
  one authoritative catalog, useful A/B work, refusal, original cleanup and
  reconstruction of B. Browser/renderer use the same LMU public seam with
  browser-appropriate artifact loading, not a claim that Node EF tools execute
  in browsers. Reuse existing examples and independent oracles; no product
  repository integration. Check actual package lock, no cross-platform imports
  or duplicate owners. Include a fresh-reader onboarding task; the independent
  human A.1 trial is not claimed by agent self-review.
* Keep adopted contracts, business state, permissions, external effect recovery,
  artifact storage and inter-device synchronization with their existing owners.
  The intended use is trusted cooperative finite work; it does not isolate
  untrusted plugins or resume a dead JavaScript stack.

Estimate for bounded integration improvements 150–450 production LOC only for
confirmed contract gaps, 250–650 test/reference LOC, 100–250 docs LOC; complexity
4–6/10, confidence 8/10. Actual product adoption remains separately owned.

### 16.5 Delivery and review record

The source review above found real lifecycle/capacity and portability-evidence
gaps, rather than a reason to replace IndexedDB with PGlite. Work is separated:
the smaller revision-compaction design must pass its identity/custody spike
before production implementation; state-sync projections are selected and
shared execution is deferred; cross-platform acceptance requires actual
native results; integration audit/reference must not change a real product.
Update this ledger with exact commits, runs and any remaining unsupported
profiles. Pending, skipped or failed native execution is not support evidence.

### 16.6 Reuse review checkpoint and work order (2026-12-13)

Owner follow-up replaces the original era design by the narrower candidate
above. The original section is preserved in its exact predecessor and the
[reuse audit](https://github.com/agent-teams-ai/live-module-updates/pull/76#issuecomment-7675016038).
Independent review must challenge stale intent rebinding, a failed
pre-reservation attempt, receipt compaction while the serving owner remains
live, and safe native restart before implementation. A second reviewer must
challenge state-sync freshness, stop/subscribe ordering, lost notifications
and ownership separation. Fix proven shared defects at their existing owner.

Work order: (A) complete the three already authorized integration corrections
in section 16.4 and the existing native Windows diagnosis independently of
the research; (B) implement the revision-admission discriminator, then
the smallest common compaction that passes it; (C) integrate optional
read-only status projections with an exact installed state-sync cohort and
native two-context tests; (D) defer shared execution until product demand.
No actual product changes, no production history implementation or new
LMU dependency is implied by this plan update. The upstream state-sync
transaction patch is a separate Draft PR and its tests/release remain
separate. Keep the existing full qualification, admission and review rules.

### 16.7 Approved implementation: explicit durable domain initialization

The owner approved the compact history/state-sync plan and earlier integration
corrections. First fix the concrete PostgreSQL lifecycle asymmetry, without
changing the stored v1 record or the common runtime. Replace the candidate
PostgreSQL combined open with explicit create/openExisting. Bind acquisition
mode and exact inputs to the original pending owner token, keep same-owner
retry before duplicate-create refusal, and refuse missing existing state before
any write. Preserve the existing Linux claim and native commit/readback proof.
A separate native installed case exercises missing existing, duplicate creation,
lost creation/reopen acknowledgement and original receipt after reopen. Update
all maintained candidate consumers and the first-use guide; 0.4.0 remains
historical and unchanged. No production database migration or product changes.
Estimated 20–60 production lines and 50–100 tests/docs; verify exact-head CI.
The history compaction and state-sync projection remain separate increments;
this slice does not establish either one's native result.

### 16.8 Compact revision-bound implementation candidate

Review rounds before implementation: (1) opaque-ID replay after deletion is
information loss, so use a permanent installation namespace plus the existing
mutation revision as an immutable one-use token; (2) reserve before ordinary
compatibility/planning, not after it, so a refused preparation cannot be
forgotten and later rebound; (3) current-generation ownership and original
caller handles are distinct from retired history; break only fully released
predecessor links, prune the ordinary coordinator and Host handle indices,
and remove the generation tombstone only under revision-bound admission.
A separate namespace and schema 2 prevent older schema-1 writers from
interpreting compacted records. Default lifetime behavior remains unchanged;
existing domains refuse retention mismatch. No automatic schema migration.

The selected candidate adds an explicit `retention: "recent"` history
policy and `session.createIntent`. Both native stores persist the same
record semantics and use their existing transaction. The ordinary updater
and invocation boundary are still the sole implementation. The compact
profile serializes updates through settled predecessor cleanup, not ordinary
work. It preserves the exact current owner and uses the existing reconcile
path for interrupted reservations. It has count/byte retention rather than a
wall-clock or era-rotation service. It does not promise uninterrupted new
admission during a native transaction. A retained original receipt remains
observable even when the local released handle has been reclaimed. Old
requests cannot be replanned by silently changing their token.

The installed browser and PostgreSQL campaign shares a new semantic case:
101 admissions against a three-row journal, including compatibility refusal
and native reconcile, exact replay/mismatch, useful outputs, bounded record
and runtime census, stale refusal, original completion stability and reopening
with a fresh intent. No mocks substitute for actual native persistence.
The earlier v1 fault/ownership gates stay intact. This initial source is a
candidate; additional adverse schedules and exact native execution are
required before the implementation is described as delivered. No products,
new runtime dependencies or separate storage frameworks are added.

### 16.9 Optional state-sync projection candidate

Reuse the actual published core API, not a second sync engine. The existing
stores gain only `readStatus` and a shared detached canonical projection.
This returns no receipt payload, never acquires native domain custody and
does not authorize execution. Owner-completed mutations publish revision
hints through the existing BroadcastChannel transport. The installed example
is the same code snippet maintained in the usage guide, compiled outside
the checkout with exact LMU bytes and pinned `@statesync/core@1.1.0`
(candidate registry input, verified at install). No state-sync dependency
enters the root manifest or ordinary browser consumer. The additional
native test exercises two actual same-origin pages, A→B, duplicate/stale
hint, unchanged-head disable, missed-notification refresh and refusal of a
second serving owner. Observers use a distinct read-only store and never
own a generation. The upstream state-sync fixes remain separately qualified
in [PR #1](https://github.com/777genius/state-sync/pull/1). This candidate
does not qualify SharedWorker, new IPC protocols or multi-owner execution.

### 16.10 Public Host adoption: one installed signed document journey

Scope: compose the existing EF verified artifact generation and GM/Resources fixture with the **published PostgreSQL entry**, not the older private authority fixture. Reuse the exact packed author, registry, verification, composition and native-process support from the existing campaign; add the two unpatched pinned ORM peers to an isolated consumer. No application change, new authority, registry or loader. The child obtains the original real flock, creates A, refuses the signed artifact with an unknown required contribution, publishes B while an A invocation is held, serves the exact A and B outputs, releases A's real asset, closes, and exits. A new process opens the existing domain, reconstructs B and observes the exact previous receipt. Assert actual exits, asset and staging cleanup, lock and package integrity; retain the source and lock digest. The isolated journey adds only fixture composition, not production dependencies.

### 16.11 Review and gate disposition

The explicit-create/reopen and bounded-history changes passed the current strict compiler configurations and repository admission. The native library gate at c2d0485 stopped at Foundation typed lint (nine source diagnostics), before E2E. Refactor the affected state validation, receipt compaction and Host composition without changing their invariants. Print stock typed lint details after an unsuccessful gate for diagnosis. Do not relax a required check. Windows still needs actual Electron launch qualification; Firefox and macOS evidence must be tied to each exact candidate. The state-sync upstream changes retain their own native/CI acceptance; published core 1.1.0 is the independent consumer input until an upstream release is authorized. The previous implementation estimates remain estimates, not assertions of completed qualification. No merge is authorized by passing a subset of these checks.

### 16.12 Native driver and final fixture review checkpoint

On d64542b4, both native Node cohorts executed 163 of 164 tests successfully,
including the installed browser recent-history campaign, native two-context
state-sync observer, Linux Electron renderer and actual PostgreSQL Host. The
single failed test stopped at its existing strict native fixture typed-lint
census, before the signed public Host journey. Extracted the explicit-open
and recent-history cases to satisfy the same lint limits without suppression.

Windows proved the exact Electron distribution can start directly, while the
Playwright 1.65.1 Windows shell-wrapper/inspector path repeatedly failed before
renderer execution. Use a narrow native test-only driver on Windows: launch the
verified executable directly (no shell and no debug listener), use the existing
shared origin/installed byte inventory, Electron's partition protocol handler,
actual sandboxed BrowserWindows, and the same seven lifecycle/restart oracles.
The other native drivers reuse the extracted shared cases and profile setup.
Observe destruction of the actual renderer before settling its outstanding
command, verify both real application exit codes and exact process identities,
reopen the original persistent partition, and retain the actual served module
hashes. No production APIs, dependencies, sandbox flags or gate requirements
change. Native execution on the new exact head is required before declaring
Windows supported. The direct protocol evidence records bytes served to the
fixture, not the previous Playwright response-body observer.

State-sync upstream now also joins the actual coalesced refresh flight and its
trailing cycle (b2691a5), with a regression test. It remains separate from the
LMU installed published-core consumer until the upstream candidate qualifies.

### 16.13 Final-review correction packet (2026-12-13)

The exact 7b9fcd29 source completed all four qualification workflows. The
subsequent review identified four concrete issues in the maintained consumer
example, its native projection test, the public PostgreSQL receipt oracle,
and the candidate installation route. Earlier successful evidence is retained
but does not qualify changed archive bytes.

1. Keep the published state-sync 1.1.0 consumer and narrow read-only seam.
   Separate successful read health from snapshot application: an equal revision
   recovers availability without duplicate application; a newer revision must
   apply successfully; stopping the observer suppresses late health updates.
   Exercise a one-shot provider read failure, recovery at the same revision,
   and unchanged apply count/state in the existing two-tab Chromium case.
2. Require both process reports to contain known, completed original publish-B
   lookups with committed receipts and generation B before testing exact
   equality. Identical unknown results must fail, not qualify persistence.
3. Document the actual candidate archive, matching source and SHA-256, and the
   distinction from published 0.4.0. No publication is implied.
4. Re-run all applicable exact-head gates, inspect native evidence and review
   disposition, then use the ordinary protected merge route only. State-sync
   upstream PR #1 has separate transaction and refresh-flight qualification.

Scope excludes production LMU runtime/storage/protocol changes, dependency
upgrades, multi-owner execution, products, releases and gate relaxation.
Estimated 0 production LOC, 35–75 example/test LOC, 30–65 documentation LOC;
complexity 3/10, reliability target 9/10, implementation confidence 8/10 before
native qualification. Review source/lifecycle, adverse-test discrimination,
and installed artifact provenance separately; do not count queued jobs as pass.

Architecture review: distinguish the durable reservation replay rule from
public synchronous `startUpdate` replay. Test the interval after a released
local handle is reclaimed but its completed original is still retained, and
reopening while the latest receipt remains retained. Receipt observation is
`session.original`, not another update admission. No reconstructed handle or
extra persistence is needed.

### 16.14 Asynchronous projection application review

The exact `3797e740` candidate completed [native library checks](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49149967909),
[native client platforms](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49149968050),
[packed fixture qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49149968370)
and [repository admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49149968251).
The independent commit-author-identity status is not green.
Subsequent review found that a void-typed application callback could return a
rejecting Promise. Await the callback in the documented consumer before
recording an applied revision or restored availability; the state-sync engine
then handles rejection without acknowledging a failed application. Extend the
same installed two-tab test to reject asynchronously at a newer revision,
retain the previous projection, and retry the unchanged canonical revision.
No runtime or dependency changes; approximately 25–45 example/test LOC,
complexity 2/10, confidence 8/10 pending exact-head native execution.

### 16.15 Observer custody and replacement closure

All four qualification workflows completed successfully on 1d806b94. The
remaining review finding concerns a callback already in flight when stop is
called. Use an awaitable stop in the maintained example, not another runtime
or cancellation protocol. Stop disconnects the actual BroadcastChannel even
if core has not yet published its unsubscribe, prevents new adapter work,
and drains the single admitted read/application through settlement. An older
async applier may finish while stop is pending; starting a replacement that
writes the same projection is allowed only after stop settles. Health callbacks
are synchronous; an apply Promise owns all its writes, without detached work
or reentrant awaiting of its own stop. A nonsettling callback retains custody.

The installed two-tab case holds an older asynchronous application, advances
the canonical revision, proves stop remains pending, releases it, then starts
a replacement and verifies the latest projection. A second held-read case
rejects after stop; drain must still complete, health remains unchanged, and
replacement observes the latest committed revision. Preserve the previous
read/apply failure, same-revision recovery, exclusive runtime and notification
oracles. Review callback settlement, start/stop ownership, native fixture
ordering and scope together. No production LMU API/storage changes or new
runtime dependency; 25–50 example LOC and 50–90 test LOC, complexity 4/10,
confidence 8/10 pending exact-head gates. The separately qualified upstream
state-sync PR #1 is merged as 135f794b; LMU continues using published core 1.1.0.
No release or branch protection change is included.

### 16.16 Exact native gate correction and schema-2 recovery prerequisite

On 4f7826c6, repository admission, packed fixture and native client platform
workflows passed. Both native library jobs stopped in compilation with TS2345
at the two projection helper control calls; they passed strings instead of
the maintained command envelopes. Correct those calls without suppressing any
typecheck or changing the test oracle; no native projection pass is claimed
for that head. Observe the stop promise rejection immediately while retaining
its actual settlement for the test assertions.

The subsequent architecture review identified the deployment boundary:
schema 2 is committed at creation, before attachment, and the merge-base
reader intentionally rejects it. This is an opt-in, not a schema migration.
Require an already qualified schema-2 recovery artifact, configuration, lock
and candidate closure before first creation. Recovery reopens the original
installation; no reset or schema downgrade. Existing schema-1 domains and
runtime ownership are unchanged. The existing recent-history/reopen campaign
qualifies same-schema restart, not backward-compatible downgrade. The adoption
owner must qualify its own recovery artifact before production opt-in.

## 17. Native compact-history recovery at deployment and commit boundaries

Owner follow-up: finish the highest-risk remaining LMU acceptance in one
bounded increment, without changing the already reviewed #76 candidate.
The 101-admission case and clean reopen, held browser work, schema-1 native
faults and ordinary observer lifecycle already have their own evidence.
The remaining discriminator is their intersection with schema-2 eviction
and a killed owner. This successor is based on the exact #76 head
`eb7423e244f1f3d9e96d24cf609df2fa2304cab2`; final delivery must use the actual
merged base and requalify the resulting head. Do not merge into the still
open #76 branch or modify its history.

### 17.1 Scope and implementation

Use only the installed browser/PostgreSQL Host contracts, original worker
commands, native fault hooks and independent native row readers. Do not
add a runtime, storage adapter, retry service, migration or production
dependency. No product, EF/GM implementation, Runtime/Custody Keeper,
multi-tab execution, release or permission changes. A production defect
revealed by these tests is fixed only at its owning seam.

1. Create a fresh recent-history domain; destroy its actual page or SIGKILL
   its process after committed creation and before attachment. Reopen the
   same installation, compare schema, namespace, incarnation, descriptor,
   history, epoch and revision, and reconstruct exactly the canonical A.
2. Fill a three-original journal with real useful publications. Admit a
   fourth original while the native reservation completion is withheld
   (IDB) or its commit acknowledgement is lost (PostgreSQL). Verify the
   oldest completed original was reclaimed atomically, the next one is
   reserved, its preparation did not run and the head did not change.
   Destroy the original owner without reconciling. Reopen; require the
   reserved row to become interrupted without a fabricated receipt, and
   retain the exact other receipts and current generation.
3. Publish the next intent while the actual native publication readback is
   held (IDB) or commit acknowledgement is lost (PostgreSQL). Verify a
   committed canonical receipt with the original intent, atomic eviction
   and exact new head independently of the owner. Destroy the owner before
   recovery; reopen the same domain and reconstruct only the committed
   generation. Reject stale/evicted intent replay. A fresh useful successor
   must still commit and remain within the same count and reserved-byte
   limits. Retain original native row evidence, not only result booleans.

Reuse one test-only set of semantic oracles across native adapters and the
existing native fault drivers. This tests same-schema recovery, not
downgrade, disk-loss recovery or arbitrary business-effect idempotency.
Browser engine coverage is Chromium, Firefox and WebKit via the existing
installed campaigns; do not infer that this particular added case executes
in Electron merely from the separate Electron lifecycle workflow.

### 17.2 Review and gates

Review A: transaction/ack ordering, exact old/new identity and independent
canonical row observations. Review B: native process/page teardown,
interruption versus commit, bounded receipt retention and exact stale
refusal. Review C: installed-package paths, full expected-case census,
types, scope and maintainability. Require both exact Node native runs,
all selected browser/client workflows, packed fixture, identity, admission
and applicable existing checks, then ordinary protected merge and resulting
main qualification. No queued/skipped result qualifies a new head. A human
first-use trial (#46) and actual product adoption remain distinct.

Estimate: 0 production LOC if the invariant holds, 180–270 test LOC and
35–70 documentation LOC; complexity 5/10, design confidence 8/10,
reliability target 9/10 after native execution. Do not add production code
or extra packages just to increase LOC. The npm 0.5.0 release and the
remaining Central managed admission have separate owner/gate requirements.

### 17.3 Native review correction

The stacked source 4fb1f77e passed the five native client jobs, including the
new Firefox/WebKit crash-recovery case, and repository admission. Both
Node cohorts executed 163/164 tests: the installed PostgreSQL Host recovery
campaign passed, as did the installed Browser Host campaign, but the signed
PostgreSQL/Desktop fixture stopped at its existing strict typed-lint census.
The emitted diagnostic is `unicorn/no-useless-undefined` at the early
rejection observer in postgres-host-authority-cases.ts. Keep the original
publication promise and its assertion, use a null-returning rejection observer,
and explicitly include the new shared recovery-oracle source in that census.
No rule, timeout, fixture oracle or gate is relaxed. Requalify the exact new
head. The stacked PR identity status is separately refused because the base
is not the live default branch; retarget only after the predecessor merges.

## 18. Release-readiness successor: exact portable archive and current native runs

The owner approved the next critical release/adoption increment. Keep the
current stacked PR #77 and its scope; do not modify #76 or its governance.
The existing ADR-0008 trusted publication mechanism, manual dispatch,
candidate-tag readback and installed-consumer promotion remain unchanged.

### 18.1 Verified gaps and decision

Downloaded all five client artifacts and both native evidence artifacts from
source 4fb1f77e (runs 49160960066 and 49160960089). Both native PostgreSQL
authority results include the new recovery case (16 authority rows); Firefox
and WebKit each contain 23 passed cases. The signed lifecycle fixture was
blocked only by the separately corrected typed-lint diagnostic.

Linux and macOS tested archive SHA-256
`7afcddf4756ab31d3e86c6b7f772d778cf6196527ddb526172254d66038de01d`.
The Windows installed archive SHA-256 was
`863de2e49d04be57fe5bbff9d0c2751c974510d50404cd39a6213e1878f698f1`.
Independent tar member comparison found the same 75 paths and identical
compiled JS/declarations; only LICENSE, README.md and package.json differed
by CRLF. The Windows root lock digest differed too. Do not claim Windows
executed the exact public archive or normalize evidence after the fact.
Use narrowly scoped Git LF attributes on these four tracked root inputs.
Retain the existing actual native client tests.

The old release prepare selected the newest successful native run rather than
requiring the newest run itself to succeed. It also did not require the new
additional native client workflow. An ordinary source-qualified candidate
could consequently lack the actual selected platform proof.

### 18.2 Implementation and acceptance

Use one small release-evidence helper, shared by the additional client CI
aggregate and the existing release prepare. It is tooling, not a public LMU
API or new publication authority. No npm credentials or dependency changes.

1. Normalize exact tracked bytes at checkout. Require actual client artifact
   source, runtime, compiler, root lock, archive SHA-256, integrity, complete
   native results and the selected platform/architecture. Compare all five
   physical package files byte for byte in the existing client workflow.
2. Select the latest push run of each exact-main workflow (native, admission,
   clients), and require all named jobs to pass in the exact run attempt.
   Refuse historical success substitution, skipped/duplicate/missing jobs,
   and wrong-source/attempt evidence. A partial retry must not be treated as
   a complete attempt. Keep existing trusted check-run verification.
3. Download the selected native and client evidence in release prepare.
   Reuse the same client archive checker against the actual newly packed
   release candidate. Preserve the original six native archive comparisons
   and all registry/promotion checks. Do not publish, retag, or change
   protection as part of source CI.
4. Local regression tests use actual filesystem bytes and mocked metadata
   only for the negative selector controls. Native CI must run the same
   tooling on its real five-platform artifacts; confirm all applicable gates
   on the eventual retargeted head and main before release dispatch.

Review rounds: provenance and checkout; attempt/required-job selection;
actual artifact bytes and existing publication ownership. Scope excludes
Runtime/Custody Keeper, products, EF/GM implementation, Central policy,
extra registry services and release-workflow permission expansion.
Estimated ~120 tooling LOC, ~100 test LOC, ~45 workflow LOC and ~50 docs LOC;
complexity 4/10, design confidence 8/10, reliability target 9/10 after native
cross-platform evidence. No change to production source or dependencies.


### 18.3 Review successor: attempt-bound evidence and original-byte recovery

The five real client archives and both native campaigns passed on `0808366d`
(runs 49166836861 and 49166836682). CodeRabbit identified that the old stable
artifact names did not distinguish two attempts of the same workflow run.
Keep the current release policy and fix the evidence handoff: append the
GitHub attempt to native, selector and client artifact names, select that exact
attempt in the release download, and make the client aggregate and verifier
require those directories. The negative control refuses an otherwise identical
archive available only from the wrong attempt. No overwrite or fallback.

For release recovery retain the original attempt-1 preparation archive and
manifest. Revalidate against the latest complete exact-main qualification,
then hand the same bytes and manifest to the existing central reconciliation
under the new release-attempt artifact name. No rebuild or pack on a retry.
Expired source evidence requires a complete rerun of the applicable original
push workflow; unavailable original release bytes require owner reconciliation.
Do not admit historical success instead of the latest required attempt, relax
qualification, or change the central publisher. Review the first-attempt and
retry branches, refusal of missing/mismatched evidence, and unchanged
registry/promotion boundaries. Estimated ~45 workflow LOC, ~12 tooling/test
LOC and ~35 documentation LOC; complexity 3/10, confidence 8/10 before CI.

### 18.4 Exact-head review evidence and consumer installation handoff

The attempt-bound and immutable-byte recovery successor `23b62cda` passed
[Native library checks](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49171402935),
[Native client platform qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49171402983)
and [Repository admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49171403173).
Both native Node cohorts passed 169/169 (jobs 151262888722 and 151262888752),
with zero failures, cancellations or skips; the client identity aggregate
151264396230 passed. Independently downloaded the seven attempt-1 evidence ZIPs
(16700910229, 16700905441, 16700700424, 16700123132, 16700053922,
16699809481, 16699649655), verified their advertised ZIP digests, and checked
all eleven installed package archives against the actual source, SHA-256,
SHA-512 integrity and lock hash. All eleven have identical archive SHA-256
`7afcddf4756ab31d3e86c6b7f772d778cf6196527ddb526172254d66038de01d`
and root lock SHA-256
`e63f8cfe05ef11f085ac069aed8041ec14f3a02457c9278e594a73f77e1c3cdb`.
The new crash case passes in Chromium, Firefox, WebKit and the native
PostgreSQL authority suite. Chromium 24 rows per runtime, Firefox and WebKit
23 each, Electron seven per selected platform/runtime, PostgreSQL authority
16 and process six per runtime. These are nested observations, not extra
root test counts. Both local release-helper Git blobs matched their source;
5/5 local regressions on Node 22.16.0 independently passed again.

The final first-use audit found one active navigation error: README still
instructed users to download the removed stable artifact name. Correct it to
select the actual successful attempt-bound names and check the retained
provenance. The prior native ZIP really contains
`postgres-authority/archive-provenance.json` and its exact named 0.5.0 archive.
No new helper or public API is needed. This README correction changes packed
bytes, so it requires new exact-head qualification; do not transfer the above
success to the new head. Keep historical evidence immutable, and do not claim
release, merge or product adoption. PR #76 must first pass its existing approval
rule; #77 remains a stacked draft until it can be retargeted to actual main.

## 19. Native Electron recent history across actual application restart

### 19.1 Critical gap and exact baseline

Owner continuation on 2026-12-14 covers the remaining LMU-owned critical
work, not just #76/#77. Both PRs are merged. The actual main
`7deb8df11a77667f8dc6dd052c6028c5aa461949` passed
[Native 49182770945](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49182770945)
(169/169 on each Node 24.22.3 and 26.12.1, no failures or skips),
[client matrix 49182770959](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49182770959)
(all five and archive identity),
[packed 49182770924](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49182770924)
(49/49), and [admission 49182771174](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49182771174).
Independently verified original ZIP SHA-256 for seven native/client archives
(16705690565, 16704868475, 16705156044, 16705004062, 16704978305,
16704877779, 16704434044) and the packed archive 16705390291. All 25 physical
copies of the 0.5.0 package, including the eleven required for release,
match SHA-256 `d871f414d3ea140a7066a918b9e7f0cae469362ffde96a7a672ad624dda024ad`.
Each available corresponding identity matches the exact source, actual Node,
compiler 7.0.2, lockfile and SHA-512 integrity. This is native source and
package qualification, not a completed npm publication.

The current recent-history crash witness executes in Chromium, Firefox,
WebKit and PostgreSQL; the installed sandboxed Electron renderer campaign
still has seven lifetime-history rows. Its actual persistent-partition
restart has no schema-2 compaction/publication witness. This is a material
coverage gap for a long-lived desktop Host, not evidence of a production bug.
Reuse the existing native IndexedDB fault barriers and shared recovery oracles
rather than introducing another authority or Electron-specific update engine.

### 19.2 Bounded implementation and review plan

1. Extract the existing Browser recent crash sequence into the maintained
   driver-neutral lifecycle cases. Split only at the already proven final
   renderer destruction after committed publication, preserving all original
   assertions. The first segment returns the actual installation and receipt
   checkpoint; the second opens only the existing domain and checks original
   history, stale intent refusal and useful fresh successor. Standalone browser
   drivers run both segments in order as before.
2. Execute the first segment in the original Electron application and the
   second in its successor process using the same persistent partition and
   origin. Keep all seven original lifecycle rows. Verify distinct native
   PIDs, original terminal exit and identical storage path with the existing
   drivers. Renderer destruction, then actual application exit/relaunch is
   the claimed observation; do not label an orderly app exit as SIGKILL.
3. Wire the same functions into the direct native Windows driver, with its
   existing two-phase JSON handoff and exact isolated compiler input census.
   Carry the typed lifetime and recent checkpoints, stage only the existing
   shared oracle sources. No extra remote debugger, dependency, or source
   alias. Retain the actual native Windows process and sandbox checks.
4. Add the eighth named Electron result to the existing exact census. The
   original browser and PostgreSQL case inventories and assertions must
   remain unchanged. The new row must prove create-before-attach recovery,
   count-bounded compaction with unacknowledged reservation, interrupted
   original without a receipt, committed original before lost readback,
   immutable installation identity, exact revision/epoch transitions,
   eviction and no replay, reconstruction and a fresh useful publication.
5. Review rounds: source equivalence and ownership; Windows staged source
   closure and handoff; process exit/restart and failure cleanup; exact native
   artifacts and all existing gates. Require fresh exact-head native Node24/26
   and five-client matrix, eight Electron rows on each selected platform,
   all prior browser/PostgreSQL rows, admission/identity and no unresolved
   material findings, followed by normal merge and exact-main checks.

Estimate: 0 production LOC, roughly 50 moved test lines plus 30–65 net test
lines and 45–80 documentation lines; complexity 4/10, implementation confidence
8/10, reliability target 9/10 after actual native qualification. No new public
API, dependency, timeout relaxation, product integration, Runtime/Custody
Keeper development, GM/EF implementation or Central policy change. Package
inputs stay byte-identical. Preserve the current manual trusted npm release:
if an existing publication is in flight, do not merge another commit into
main before its promotion; otherwise qualify the eventual new main before
publication. Source completion and public release remain separate facts.

## 20. Recent history byte pressure: native eviction and atomic refusal

### 20.1 Evidence and scope

Section 19 qualifies the missing Desktop restart. The remaining independent
bounded-history discriminator is byte pressure while count slots are free.
The original schema-2 history tests use a 3-attempt/32768-byte policy. Actual
native crash receipts on source `76354a1d` (ZIPs 16705409850, 16706500754,
16706436325 and 16706561345) occupy 9879 reserved bytes after compaction; the
count bound, not the byte bound, triggers eviction. The older 1024-byte
capacity refusal cases use lifetime retention with an empty journal.

An isolated discriminator executed the actual emitted private state and
transition modules extracted from the qualified main npm archive (SHA-256
`d871f414d3ea140a7066a918b9e7f0cae469362ffde96a7a672ad624dda024ad`)
under local Node 22.16.0. With eight count slots and 3800 bytes, it observed
ordinary reservation charges 3140 and 3284, and a valid 256-character
quote-only closure identifier charged 4811 bytes after JSON escaping. The
second ordinary publication evicted the first solely for byte pressure;
the oversized reservation threw without altering the retained row. After
fencing/reconciliation, a fresh ordinary publication succeeded. This is a
private transition discriminator, NOT installed native E2E or a newly found
production defect. Actual byte totals depend on the native request identity.

### 20.2 Bounded acceptance and review

1. Reuse the existing recent-history shared command driver and installed
   browser and PostgreSQL Hosts. Choose eight slots and 3800 bytes; publish
   two short valid intents. Read actual native records; prove both individual
   charges fit, their sum does not, and count slots were free. The newest
   committed original remains and the older original is unknown; a retained
   local handle may replay its exact observation without native mutation.
   After that handle is reclaimed, refuse the old intent. Observe useful
   work from the new generation.
2. Issue a valid revision-bound intent with 256 literal quote characters in
   its closure identifier. Prove reservation fails before preparation,
   no native original/receipt is created, and the complete canonical record
   (including revision, head, and retained original) is unchanged. Reconcile
   through the existing Host path, verify original receipt and useful work,
   and after the original local handle is reclaimed, confirm the rejected
   token cannot be admitted again. Observe that the recovery epoch/revision
   advance while all prior durable originals remain unchanged.
3. Admit a fresh small intent after reconciliation. Verify new publication
   and bounded byte eviction again with the count slots still free. Close
   and explicitly reopen the same installation, compare the latest original
   and useful recovered generation, and reject old intents.
4. Keep one shared semantic oracle with existing driver wiring; retain all
   old cases. Execute in installed Chromium/Firefox/WebKit and native
   PostgreSQL, not an in-memory substitute. The Electron-specific section 19
   remains separate (same durable implementation, no claim of a new Electron
   byte-pressure row). Compare raw IDB and SQL records and exact scenario
   inventories; preserve strict lint/TS7, runtime and all release gates.
5. Review source/transaction semantics, valid oversized input and refusal
   specificity, independent record observations, and real native receipts.
   Qualify exact head on Node24/26, five client profiles, admission/identity
   and applicable packed fixtures, then normal merge and resulting-main CI.

Estimate 0 production LOC, 65–105 shared test LOC plus 25–50 driver/assertion
LOC and 45–60 plan LOC. Complexity 4/10, design confidence 8/10, reliability
target 9/10 after native evidence. No public API, dependency, new store, new
runtime, timeout increase, or additional release authority. Prepare this
successor against the exact #78 tree without moving its active head. Once
#78 is normally merged, transplant only this successor diff onto actual
main and open its one delivery PR; do not run competing stacked PR CI merely
to consume the queue. Do not modify main during an active npm release.

## 21. Released PostgreSQL Host: actual 0.4.0 to 0.5.0 installation handoff

### 21.1 Critical compatibility discriminator

The public 0.4.0 Host uses the combined `open` method and optional MikroORM
7.2.13 peers; the candidate 0.5.0 uses explicit `create` / `openExisting`,
MikroORM 7.2.14, shared durable state and a separate opt-in schema 2. The
accepted contract preserves schema-1 records and explicitly refuses older
readers on schema 2. Existing installed tests exercise both formats using
the current package; the ordinary frozen caller proof uses earlier
root-only archives. Neither is evidence of an actual previously published
PostgreSQL Host producing the installation and a different installed
version reopening it. This is a material pre-publication compatibility
gap, not a reproduced production defect or authorization to migrate products.

Use the actual public 0.4.0 registry package, verified independently against
the successful immutable [release run 49031265815](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49031265815).
Its original registry readback ZIP 16641610092 has SHA-256
`750dc7d7493ac11683da027c567ac4f63f45ac5512c65853c7001f921472e1a6`.
The 0.4.0 tgz SHA-256 is
`4c9b29448d1ebeb76c2c48b4a8008c06e8348b8afbe768e42121adb0c49aadb8`,
SRI `sha512-n4tviCqFsPwKVGVKY2Zzddo8qwxousIxhbNH2UUyCE3oh4CFht4VgkAZYr5Lgx0nANmbhc7Pr1So7Ihg8s8Vdw==`.
Reuse the actual maintained 0.4.0 public worker at release source
`1bdad4636500efd4adad0270d6f1aa18494dfab2`, Git blob
`d651affe1617055d9b2b0765576b4eec7530c201`, relinking only its two
deliberate public imports, with the existing strict consumer compiler.
No recompilation of the 0.4.0 library, mutable tag, fallback version,
fake old record, declaration shim or new production migration mechanism.

### 21.2 Implementation and acceptance

1. Extend the installed PostgreSQL fixture with an isolated previous-release
   consumer: fetch the exact public registry archive, verify real SHA-256
   and SRI before install, use the matching ordinary unpatched peers,
   verify lock identity and installed archive members. Fetch the pinned old
   worker by exact commit and verify its Git blob identity. Compile against
   actual old declarations using the current strict fixture configuration.
   Keep its source/archive/lock/emitted evidence separate from 0.5.0.
2. Use the existing native PostgreSQL process/lock fixture. Old worker
   creates schema 1, attaches A, publishes B, retains the exact receipt,
   disables and explicitly closes its session and store. After that process
   is gone, the current worker uses `openExisting` on the same SQL row,
   incarnation, initial descriptor and lock. Prove the original history,
   head, enabled flag and format remain exact; only owner/epoch/revision
   and release fields change during acquisition. Disabled attach does not
   prepare; enable then reconstructs B, retains the original receipt,
   refuses an old attempt without preparing and succeeds with a fresh C.
3. Create an independent opt-in schema-2 installation with the current
   worker, publish one actual intent and close. Attempt reopening it
   with the installed 0.4.0 worker. Require the specific incompatible
   schema refusal and unchanged entire native SQL record. Join/terminate
   that test child and reopen with the current package, reconstruct useful
   work and the exact original receipt. Do not claim rollback to 0.4.0
   supports schema 2; do not reset or convert a domain.
4. Preserve all existing native cases, compiler, test timeout and release
   checks. Add named exact rows to the existing PostgreSQL inventory.
   Record actual package, peer, compiler and process identities, raw SQL
   before/after observations, positive and rejecting public facts.
   Run native Node24 and Node26, five additional clients and archive
   identity, packed/admission/identity; review and normal merge only
   after #79 resulting-main and this exact head pass. Verify resulting main.
5. Independently review version/artifact provenance, old/current process
   handoff and ownership, persisted receipt comparison and refusal
   specificity, then actual native evidence and source/package boundary.

Estimate: 0 production LOC, 55–80 installed fixture LOC, 70–110 native case
LOC, 55–80 plan/navigation LOC. Complexity 5/10, confidence 8/10 before
native execution, reliability target 9/10 after both runtime cohorts pass.
No changes to shipped API, dependencies, package inputs, required checks,
timeouts, product data, other owner lanes or existing manual trusted release.
Do not merge while any current npm release is active. The actual registry
release and independent human acceptance remain separately verified.

### 21.3 Independent source and artifact review

Downloaded the real 0.4.0 release registry ZIP, verified the advertised ZIP
hash, both package hashes and all 57 regular archive members. Its manifest
declares the four old public exports and exact 7.2.13 ORM peers. The prior
source-native receipt 16638546528 from run 49024557746 is available but its
PostgreSQL result rows do not retain the complete canonical SQL document;
they cannot substitute for this new cross-version discriminator.

Reviewed the old/new persisted state readers and acquisition contract:
the default schema-1 fields, original charge, lock identity and epoch rules
are retained; the old reader explicitly rejects schemaVersion != 1. Source
review strengthened the new fixture to require the exact old archive census,
useful invocation through the actual old package, committed old receipt and
completed cleanup of the refused replay before the fresh current update.
The old reader's refused open may retain local claim custody; its actual
test process is joined before the new reader opens, without any schema reset.
This is source review and original release-byte verification, not yet
execution of either new native case. No production or dependency changes.

### 21.4 Native first execution and review correction

Exact head `b0dbaf85`, native run 49190723478, jobs 151325068016
(Node 24.22.3) and 151325068012 (Node 26.12.1), each reported 168/169.
The actual installed PostgreSQL Host test passed on both runtimes. Independently
downloaded original ZIPs 16708303256 and 16708171856, verified their published
SHA-256, the genuine 0.4.0 package SHA-256/SRI, old worker Git blob and lock with
7.2.13 peers, current 0.5.0 package identity, and all 19 native authority rows
per runtime. Both new cases pass: schema-1 before epoch 2/revision 6, acquisition
increments each exactly once, original receipt retained, useful C; schema-2
old reader refuses and current reader restores the same namespace, head,
candidate and originals. Distinct actual process IDs are retained. The immediate
post-refusal SQL equality assertion passed but its raw observation was discarded.

The separate signed/desktop E2E failed before execution in existing strict
native typed lint: `unicorn(consistent-function-scoping)` on the nested
download helper and `eslint(max-lines)` (533 > 500) on the authority case
file. Keep the rules: move the noncapturing helper to module scope and extract
the two cohesive version-handoff cases into one test file with the existing
typed launch/restart/close infrastructure. CodeRabbit additionally found the
wrong npm strict peer option and missing raw post-refusal evidence. Use
`--strict-peer-deps` for npm and retain the exact immediate SQL observation
in the evidence row, still asserting equality. No new abstraction, runtime
dependency, timeout or gate relaxation. The original failed signed run remains
failed; require complete new exact-head CI before merge.
