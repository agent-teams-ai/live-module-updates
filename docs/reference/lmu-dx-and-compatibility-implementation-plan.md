---
id: docs.reference.lmu-dx-and-compatibility-implementation-plan
type: reference
status: active
owner: live-module-updates/maintainers
summary: Scoped implementation and delivery plan for frozen 0.2 caller compatibility, maintained installation guidance and reusable TEST consumer profiles.
---

# LMU DX and compatibility implementation plan

## 1. Результат, исходная точка и полномочия

Дата: **2026-12-12**. Владелец поручил превратить исследование готовности к
массовому использованию в подробный план, проверить его несколькими независимыми
проходами, затем реализовать, проверить end-to-end и слить нужные изменения.
Это исполняемый successor закрытых adoption/scale increments. Он не объявляет
их заново незавершёнными и не создаёт второй общий backlog.

Базовый main: `0aad58c4b098cf96c084470a8d37acbb7f4b7caf`, результат
[PR #67](https://github.com/agent-teams-ai/live-module-updates/pull/67).
Его [main run](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48900822537)
проверил точные Node 24.22.3 и 26.12.1, по 159/159 native tests. Этот результат
принадлежит базовому source, а не будущей реализации данного плана.

Целевой результат: существующий потребитель 0.2 продолжает работать с новым
пакетом без правки своего исходника; первый пользователь получает актуальный
путь установки; агент находит существующий пример автора, его Host binding и
полезный live case; интегратор видит заполненный профиль реального TEST Host,
а не вынужден заново выводить правила из девяти пустых полей.

Текущий статус этого документа: **A–D реализованы; локальные exact-Node gates,
hosted source CI на обоих Node и реальный published reader прошли**.
Три implementation/evidence review rounds завершены без открытых material
findings. [PR #68](https://github.com/agent-teams-ai/live-module-updates/pull/68)
слит в main как `a9ec4a45584c2c491d29ae40a3f2a74ed057745d`.
Следующий назначенный increment принадлежит [pre-adoption foundation plan](lmu-pre-adoption-foundation-implementation-plan.md);
он не открывает заново завершённые A–D.
Review и delivery ledger ниже меняются только после соответствующего наблюдения. Plan не является
доказательством успешного CI, опубликованной установки или product readiness.

Владельцы правил: [AGENTS](../../AGENTS.md),
[usage contract](../architecture/cooperative-operation-usage.md),
[agent reference](../architecture/agent-module-reference.md),
[source ownership](../architecture/source-ownership.md),
[adoption programme](lmu-adoption-programme.md) и
[предыдущий delivery ledger](lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger).
Для данного successor последовательность и текущий статус находятся только
здесь; документы навигации ссылаются на него, не копируют checklist.

## 2. Что подтвердило исследование

| Наблюдение на базовом source | Практическое последствие | Изменение |
| --- | --- | --- |
| `packed-consumer.test.ts` проверяет fresh и retained packages, но берёт caller из текущего checkout | Одновременное изменение caller и library может скрыть несовместимость со старым приложением | B: неизменённый historical caller → fresh package |
| В сохранённом published-reader packet уже есть public-facing consumer 0.2 и исходные observations | Новый архив примеров и ручная синхронизация копий не нужны | Использовать выбранные members существующего sealed packet |
| Current tutorial воспроизведён; CI исполняет maintained counterparts, но не читает его координаты и ожидаемый JSON | Будущая правка текста может разойтись с проверенным package/example input | C: ограниченный guard и реальный опубликованный replay |
| `docs/README.md`, начало status и completion map ведут к legacy 0.1 как к текущему входу | Новый пользователь может выбрать пакет без `firstPublication` | A: current route и явная историческая маркировка |
| Portable recipe указывает pnpm 11.25.0, его workflow/package выбирают 11.28.10 | Лишнее расхождение при воспроизведении | A: исправить конкретную инструкцию |
| Авторский Format source, его generation C binding и live case уже существуют | Новый starter или дублированный demo добавил бы сопровождение | A: связать три существующих исходника |
| Девять полей consumer profile определены, но нет одного заполненного образца | Проекты повторно обсуждают одни и те же границы | D: заполнить существующий composed TEST profile |

Это не диагноз отсутствующего hot update: live A → B, held A, native cleanup,
readiness, bounded streams/events, state compatibility, process recovery и
масштабирование независимых domains уже имеют свои bounded references.
Исследование не выявило нового подтверждённого дефекта core, требующего
расширить публичный API в этом increment.

## 3. Scope и единственный владелец каждой ответственности

| Область | Владелец | Решение данного increment |
| --- | --- | --- |
| Cooperative invocation, update operation и generation-bound work | LMU | Сохранить public API и production `src` |
| Canonical publication, original receipts, state, grants, effects | Host / фактический receiver | Документировать пример, не создавать общий Host SDK |
| Construction и coherent dependency closure | GM | Сослаться на принятый composed reference; не менять GM |
| Artifact verification и plugin contributions | EF / отдельный plugin owner | Сохранить ownership и pins; не реализовывать плагины |
| Повторяемая package qualification | Существующий LMU packed harness | Добавить два узких guard, использовать его installations и evidence |
| Navigation / consumer profile | Существующие docs и reference README | Исправить факты, заполнить пример, связать owners |
| Runtime / Custody Keeper | Отдельная приостановленная работа | Пауза до буквального «ГО» сохраняется |
| Human first-use acceptance | Незнакомый с проектом человек, issue #46 | Не подменять агентом и не закрывать автоматически |
| Real product adoption / production release | Принимающий product owner | Не интегрировать реальный проект и не заявлять public npm release |

Не добавлять новый coordinator, registry, resolver, event bus, scheduler,
generic Markdown executor, documentation framework, template generator,
version manifest или пакет зависимостей. Не вводить автоматический retry
бизнес-эффектов, принудительное освобождение ресурсов по timeout или eviction
неизменяемой истории. Strict TypeScript и existing quality gates сохраняются.

## 4. Спорные решения: варианты и выбранные границы

Оценки ниже — для опытного инженера при наличии нынешних prerequisites, а не
обещание elapsed time агента. P — production/integration code, T — maintained
test/harness code; documentation считается отдельно. U — уверенность в
пригодности решения, N — ожидаемая надёжность именно указанного scope,
C — сложность (больше хуже). Все оценки 1–10; confidence оценки объёма отдельно.
Диапазоны не складываются между альтернативами одного решения.

### 4.1 Что именно заморозить как старого потребителя

| Вариант | P / T / документация, engineer-days | U / N / C; confidence | Вывод |
| --- | --- | --- | --- |
| Продолжить только current caller против нескольких пакетов | 0 / 0 / 5–10 LOC; 0.1–0.2 дня | 4 / 5 / 1; 9 | Дешёво, но наблюдённый пробел остаётся |
| **Один historical root caller 0.2, извлечённый из существующего packet** | 0 / 90–170 / 20–45 LOC; 0.75–1.5 дня | 9 / 9 / 3; 7 | Выбрано: полезная совместимость без новой corpus |
| Создать один новый emitted-JS baseline для будущих commits, сохранив source guard | 0 / ещё 80–160 / 30–60 LOC; ещё 0.75–1.5 дня; отдельно 200–330 generated/frozen JS LOC | 5 / 8 / 4; 6 | Технически возможно без all-version matrix, но добавляет новую support обязанность, которая сейчас не принята |

Сохраняются три уже опубликованных TS member: `consumer-contract.ts`,
`consumer-authority.ts`, `publication-contract.ts` — **305 существующих строк**.
Их public imports уже преобразованы самим историческим reader. Новых frozen
source LOC нет. Исторический caller JS в packet отсутствует; emitted JS,
скомпилированный сегодня, обозначается как сегодняшний compiled route.
Отдельная матрица всех версий не является обязательной ценой emitted baseline
и не нужна выбранному решению. Отложенный вариант отвергнут из-за отсутствия
требования поддерживать именно ранее собранные consumers, а не из-за
искусственно завышенной цены полной version matrix.

Отдельный выбор `/testing`: freeze ещё 23 TS строки вместе с exact eight-law
output либо оставить существующий maintained `/testing` lane. Выбран второй
вариант: добавление полезного нового authority law не должно автоматически
нарушать неоговорённое обещание вечного списка из восьми тестов. Public testing
entry продолжает проверяться against current/retained packages существующим
harness. Новый **historical** guard ограничен root/useful/publication profile;
он не доказывает неизменность всей testing API или Resources entry.

Frozen baseline нельзя обновить в том же исправлении только ради зелёного CI.
При настоящем breaking change сначала определить support/version policy и
миграцию, сохранить прежний baseline и объяснить новую границу отдельным
reviewable решением. Additive изменения, не меняющие используемые контракты и
наблюдения, должны проходить без редактирования caller.

### 4.2 Чем доказывать, что compatibility guard умеет отказывать

Есть две достаточно правдоподобные альтернативы; искусственную третью не вводим.

| Вариант | P / T, engineer-days | U / N / C; confidence | Решение |
| --- | --- | --- | --- |
| **Тот же frozen caller против настоящего retained 0.1** | 0 / 15–35 LOC внутри B; 0.2–0.4 дня | 9 / 9 / 2; 8 | Выбрано: только `firstPublication` отсутствует, ordinary installation уже доказана |
| Мутировать declaration/producer или написать специальный несовместимый mock | 0 / 45–100 LOC; 0.4–0.8 дня | 6 / 7 / 5; 6 | Лишняя искусственная модель и риск отказа по нерелевантной причине |

Ожидаемый отказ — **ровно TS2339 в `frozen-consumer/publication-contract.ts` на строке 8**
с отсутствием `firstPublication` у `UpdateHandle`. Missing package, install
failure, другая диагностика, crash или timeout не являются успешным control.
Этот отказ не делает поддерживаемый legacy ordinary API дефектным: новый caller
намеренно требует providing artifact 0.2. Runtime старого пакета с caller,
который не прошёл type qualification, не исполняется.

### 4.3 Насколько автоматизировать документацию

| Вариант | P / T / документация, engineer-days | U / N / C; confidence | Решение |
| --- | --- | --- | --- |
| Только ручной published replay после изменений | 0 / 0 / 10–20 LOC; 0.25–0.5 дня за изменение | 7 / 7 / 1; 8 | Реален, но случайное расхождение координат ловится поздно |
| **Узкий guard координат/рецепта/observed JSON в existing harness + published replay** | 0 / 65–140 / 15–35 LOC; 0.5–1 день | 9 / 8 / 3; 7 | Выбрано, два результата имеют разные границы |
| Generic Markdown shell executor или генерация tutorial из нового manifest | 0 / 250–600 / 50–100 LOC; 2–4 дня | 5 / 7 / 7; 5 | Новый язык/runner/owner и дублирование Docs Protocol без соответствующей пользы |

C проверяет именно один известный tutorial, не произвольный shell и не поведение
любой будущей Markdown-команды. Публичная HTTPS доступность и literal setup
проверяются настоящим опубликованным reader отдельно. Static success не
называется clean published installation.

Current tutorial может в будущем перейти на новый pinned example. Это не
основание автоматически передвигать historical B baseline. У этих входов
разные сроки жизни; общий низкоуровневый digest helper допустим, общий mutable
manifest со скрытой синхронной сменой обеих идентичностей — нет.

### 4.4 Пример Host: добавить starter или сделать существующий понятным

| Вариант | P / T / документация, engineer-days | U / N / C; confidence | Решение |
| --- | --- | --- | --- |
| **Заполнить девять полей в existing composed README и связать actual files** | 0 / 0 / 35–70 LOC; 0.25–0.5 дня | 9 / 8 / 2; 8 | Выбрано: один исполняемый источник, нет второго implementation |
| Создать отдельный starter/template или generic Host SDK | 100–300 / 100–200 / 80–150 LOC; 2–4 дня | 5 / 7 / 6; 5 | До доказанной общей product seam добавит ownership и синхронизацию |

Filled profile — пример требований конкретного TEST Host. Он не становится
новой обязательной schema, runtime configuration или второй нормативной
спецификацией. Product authors ссылаются на owners и заполняют свои отличия.

## 5. B: frozen caller → fresh library, пошагово

### 5.1 Единственный исторический источник

Использовать уже retained
[`published-reader.tar.xz`](../research/evidence/lmu-retained-current-delivery-20261211/published-reader.tar.xz).
Его SHA-256:
`5d0ab083a92d0d2280a95552739fe99225f56532573dafc6f64ac58a4206ca66`.
Сначала проверить archive bytes/hash, затем читать внутренний
`regular-files.manifest.json` и только allowlisted members. Внутренний manifest
принадлежит hash-bound archive; внешний
[`published-reader-manifest.json`](../research/evidence/lmu-retained-current-delivery-20261211/published-reader-manifest.json)
остаётся удобным index исходного packet, не новой mutable authority.

| Member | SHA-256 |
| --- | --- |
| `consumer/consumer-contract.ts` | `be6bb2671721d186355f15ded1c9d7fdcff7c1946172c401c2c742d3217ad83d` |
| `consumer/consumer-authority.ts` | `408820b443fdbd9aec5904ad39030543c9cb891e336f0a2e7914331dc17c2629` |
| `consumer/publication-contract.ts` | `93432c4ce0663d57f8f4f1f69068ca337e5d8f1d3c5076052396ee9f03b60ebd` |

Hash values в этой таблице — пояснение provenance, не повод создавать ещё один
generated version manifest. Runtime guard получает named member hashes из
внутреннего manifest после проверки целого archive. Проверить bytes каждого
выбранного member, его имя и единственность записи. Извлекать в память только
нужные TS, исходный `consumer/inputs.json` и полезный original output. Не
восстанавливать весь archive, старые node_modules, npm cache, setup или lock.

Точный useful-output member — `evidence/016-useful-publication/stdout.txt`.
В reference retained-0.2 роли обязательно сопоставить `consumer/inputs.json`
(`sha256`, `integrity`, `examples`, `retention`, `archivePath`, `archiveBytes`)
с фактически проверенным retained-current artifact и его owning input.
Role label без такого join недостаточен. Fresh artifact сравнивается со своей
actual inventory; его SHA/SRI не обязаны равняться историческому пакету.

### 5.2 Existing installations и strict compile

1. Existing harness pack/build/verifyInstalled квалифицирует fresh, retained 0.1
   и retained 0.2 packages как раньше. Не добавлять ещё один npm installation.
2. В каждой ordinary installation создать отдельный frozen caller directory.
   Из него package resolution должен вести к уже проверенной installation.
3. Записать три TS файла **без замены импортов и без переписывания исходника**.
   Хеши staged files должны совпасть с historical member hashes.
4. В parent consumer создать `tsconfig.frozen.json`, расширяющий уже проверенный
   ordinary strict config: ES2024, NodeNext, `types: []`, `skipLibCheck: false`,
   `noUncheckedIndexedAccess`, exact optional properties, erasable syntax и
   relative import rewriting сохраняются. `rootDir: frozen-consumer`,
   `outDir: frozen-out`, include — ровно три `frozen-consumer/*.ts` пути.
   Вызвать существующий `compileConsumer` из parent installation, чтобы его
   installed declaration path и isolated source inventory оставались верны.
   Native entry — `./frozen-consumer/publication-contract.ts`, compiled entry —
   `./frozen-out/publication-contract.js`. Старый noEmit receipt исторический;
   текущий compiled route не называется историческим emitted JS.
5. Для retained 0.2 и fresh — compile success, точные installed declarations и
   isolated source set. Existing `compileConsumer` сейчас проверяет наличие
   public declaration и non-declaration sources; он не проверяет всю `.d.ts`
   inventory. Вернуть его уже полученный `listFiles` и **только для frozen
   profile** дополнительно разрешить declarations установленного LMU `dist`
   и actual compiler ES/decorator libs. DOM/WebWorker, Node ambient и producer
   declarations не допускаются. Не приписывать старому oracle этой проверки
   задним числом и не ломать отдельный Resources lane, где DOM выбран явно.
6. Запустить root publication scenario в native TS и emitted JS. Каждый результат
   сверить с original archived JSON, а не с expected object из текущего caller.
7. Для retained 0.1 — compiler invocation `-p tsconfig.frozen.json --noEmit
   --pretty false`, actual exit 1 и точный diagnostic из §4.2. Не допускать
   emitting compile в negative роли. Existing ordinary lane остаётся успешным.
   Это существенная разница между ожидаемым отказом нового caller и сломанным
   артефактом; unsupported runtime entry не запускается.

### 5.3 Что именно защищает useful scenario

Проверяются A result 42, B result 63 при удержанном A, nested generation A,
последующий C result 84, exact owner binding, compatibility до evaluation,
отказ после close, три release, cleanup initial failure и восстановление после
definite publication refusal. Passive first observation предоставляется 0.2.
Первоначальная неизвестность, все native/PG/effect cases и большие нагрузки
остаются в своих existing tests; данный маленький baseline не заменяет их.

### 5.4 Receipt и ошибки

Рядом с существующими per-artifact receipts сохранить: source SHA, actual Node и
compiler, input archive hash, selected member hashes, original input identity,
actual artifact hash/SRI, actual installed lock hash, compiled/native observations
либо точные rejecting diagnostics. Source `local-unpublished` допустим только
для локального прогона; delivery evidence использует provider source.

Полезный failure output сохраняется до последующего success assertion; cleanup
временных файлов не должен уничтожать единственную диагностику. Ошибка чтения
исторического packet не превращается в skip. Один root runner test может
содержать несколько nested observations; не складывать их в вымышленный счётчик.

## 6. C: tutorial contract guard, пошагово

Добавить узкий helper рядом с packed consumer и вызывать после успешных
retained-current ordinary/publication/testing observations. Передавать уже проверенный
artifact input, actual observations и текст tutorial. Не дублировать artifact
identity в отдельном конфигурационном файле.

Проверить следующие связи:

1. Единственный известный `setup.mjs` heredoc и его immutable base/retention,
   example commit, archive path, expected SHA-256/SRI/size.
2. Retention/path/hash/size совпадают с уже проверенным retained-current input;
   example coordinate соответствует явному source input принятого tutorial.
3. Четыре download/relink triples уникальны: ordinary caller, authority,
   publication caller и `/testing` caller. Три root imports и один testing
   import ведут к public entry. Нет отсутствующего/дублированного файла.
4. Runtime whitelist соответствует принятой exact Node cohort. Npm version
   остаётся наблюдаемым входом reader; не приписывать его Node binary.
5. Vendor filename и `file:vendor/…` dependency совпадают с basename проверенного
   archive. Это статическое согласование literals; actual установленную
   зависимость отдельно доказывает published reader.
6. Полезный command использует `runPublicationConsumer`, существующий entry и
   installed package identity, а ожидаемый JSON — actual successful ordinary
   publication result retained-current lane.
7. Шаг authority laws действительно импортирует/исполняет `runTestingConsumer`;
   его passed/disposed expectations согласованы с actual maintained testing
   observation этого пакета. Это проверка текущего tutorial, не frozen law census.
8. В evidence записать tutorial hash и проверенные coordinates/result, чтобы
   receipt можно было сопоставить с точным source в PR/main.

Не строить parser общего JavaScript. Проза, ссылки, незначащий whitespace вне
literal values/routes и порядок
четырёх triples могут меняться без новой package qualification. Материальная
смена формата executable recipe требует явного изменения маленького guard и
published replay. Обещание guard ограничивается перечисленными связями; он не
доказывает семантику произвольной добавленной команды.

Осмысленные дешёвые отрицательные controls: подмена retained coordinate/digest,
подмена useful expected value, wrong `/testing` relink и замена publication
caller на ordinary при том же числовом результате. Каждый сохраняет распознаваемую
форму документа и достигает конкретной identity/result/entry assertion.
Broken parsing или missing input
не считаются доказательством negative result. Нужен также разрешённый вариант
с перестановкой triples/незначащим whitespace, если parser это обещает.

Tutorial скачивает sources по example pin `67bea1f3…`, а maintained harness
читает rolling checkout. Сейчас четыре raw source совпадают; future equality
не обещается. Уточнить tutorial phrasing «these same files» и «same maintained
source»: pinned recipe и maintained scenario имеют разные identities, а каждый
published replay сохраняет свои actual downloaded source hashes.

Внутри CI network download для C не нужен. После публикации reviewed source
новый reader скачивает **сам guide по полному immutable PR head**, сохраняет
его URL/bytes/hash и выполняемые literal commands, затем исполняет transcript
в чистом consumer. Сохранить actual downloads, inputs, installed inventory,
lock и stdout. После merge отдельно сравнить actual main guide bytes и все
pinned inputs с уже воспроизведёнными; equality — byte join, не второй запуск.
При отличиях, затрагивающих reader, повторить опубликованный replay.
Если текущая среда не
имеет HTTPS доступа, static result этим не подменяется: использовать штатный
доступный published execution route, не менять политику сети.

## 7. A: current navigation и существующие примеры

Правки ограничены maintained navigation, не историческими receipts:

| Файл | Конкретная правка | Критерий |
| --- | --- | --- |
| `README.md`, `AGENTS.md` | Короткая ссылка на текущий assigned increment при сохранении scope owner | Нет stale current-task route или изменения полномочий |
| `docs/README.md` | Первый package route → current tutorial/0.2 delivery; legacy route явно датировать | Новый пользователь не выбирает 0.1 для `firstPublication` |
| `docs/status.md` | В начале current successor, старые 138-test facts помечены checkpoint | Исторические numbers/source не переписаны |
| `docs/plans/competitive-extension-implementation-plan.md` | LMU-only map ссылается на current delivery, legacy сохранён как historical | Нет второго списка readiness facts |
| `docs/explanation/lmu-openclaw-comparison.md` | W1/W4 больше не названы будущими; человеческая DX acceptance по-прежнему отдельная | Объективное comparison без нового superiority claim |
| `tests/qualification/portable-document/README.md` | Исправить current pnpm 11.25.0 на принятый 11.28.10 | Совпадение с owning package/workflow |
| `docs/architecture/agent-module-reference.md` | Краткий author → binding → useful live source triplet; bounded event route; ссылка на filled profile | Три источника находятся без чтения всего backlog |

Author triplet: `portable-document/consumer/author-format.ts` →
`composed-document/hosts/generation-owner.ts` →
`composed-document/hosts/live-cases.ts`. Эти файлы не копировать и не менять
ради документации. Source hash/no-edit protection уже принадлежит composed
fixture. Bounded event route ведёт к actual observation policy/cases, остаётся
private TEST, не становится новым public event SDK.

Current delivery по-прежнему имеет отдельные producer commit, retained archive
commit, tutorial/example commit и later main. Не заменять их одним «current
version». Не менять accepted ADRs, `.tgz`, historical evidence или даты прежних
событий. Новые ссылки проверяются Docs Protocol и ручным context read.

## 8. D: заполненный composed TEST consumer profile

В existing composed README добавить таблицу из уже принятых девяти полей с
ссылками на actual owning code. Она должна содержать конкретные ответы:

1. Один document activation domain; coherent Document/Format/Export/Summary
   closure; один Host runtime и фактический authority owner.
2. Meaningful document behavior и input/output ownership, без обещания
   transactional business effects, которых reference не реализует.
3. Exact generation/code/config binding и readiness до publication.
4. Finite invocations; scoped stream/observation имеют отдельные selected cases,
   а не неограниченное event processing обещание.
5. Actual native state/revision/schema/grants owner. A сохраняет исходную
   closure, но final receiver проверяет current generation/grant/revision.
   Не обещать automatic business retry: failed outer result может следовать
   после уже выполненного эффекта; соответствующий observation case обязателен.
6. Initial, partial, late и retired ownership; actual Node/Chromium witnesses.
7. В данном composed Host `published()` наблюдает native authority; original
   completion — terminal observation, не гарантия полного физического release.
   Current `inspect()`/`ownershipReleased` и независимые FD/listener probes
   отдельно доказывают освобождение; cleanup debt/authority flight возможны.
   Не писать, что этот source уже использует
   `firstPublication`; providing ordinary caller указан отдельной ссылкой.
8. Фактические defaults 16 work / 32 attempts / 2 candidates / 2 retained,
   реальные overrides отмечаются по owner source. Finite session closes;
   бесконечная автоматическая renewal здесь не квалифицирована.
9. Existing package/runtime pins и positive/rejecting/recovery commands/rows,
   ссылки вместо новой таблицы версий.

Сверить каждый ответ с source и owning contract. Если поле reference не
реализует, написать его точную границу и требуемого product owner. Не заполнять
«поддерживается» по одному названию interface. Не делать импорт requirements из
реального проекта и не менять shared Host ради красивого documentation example.

## 9. Реализация, порядок и владение файлами

| Шаг | Работа | Владелец изменений | Выход |
| --- | --- | --- | --- |
| P0 | Прочитать live source/rules, создать план через Docs Protocol, опубликовать Draft PR | Root | Reviewable plan и точный baseline |
| P1 | Три review rounds: contracts, DX, falsifiers; исправить material findings | Независимые reviewers + root | Исправленный plan ledger |
| B | Исторический source loader/qualification helper, root integration | Один helper owner; shared packed harness — root | Positive retained0.2/fresh и precise legacy refusal |
| C | Tutorial-specific helper и meaningful controls, shared join | Другой helper owner; root integrates | Статический receipt с ограниченным scope |
| A/D | Навигация, author route, один filled TEST profile | Один docs owner | Source-accurate user/agent path |
| V | Quality gates, focused packed test, implementation reviews | Root + независимые reviewers | Исправленный exact PR source |
| E | Published reader, exact final-head native CI и review resolution | Root / fresh reader | Фактическое delivery evidence |
| M | Ready, проверенный owner merge route, resulting-main checks | Root | Проверенный merge и truthful receipt |

B и C helpers могут разрабатываться параллельно после plan review. Общие
`packed-consumer.test.ts`, metadata, topology projection, PR и final ledger имеют
одного владельца. Source `src`, package versions/dependencies/locks, workflows
и native install policy не входят в planned change. Если quality topology
требует обновления из-за новых test files, использовать его существующий owner
projection, не редактировать вычисляемый JSON вручную.

Конкретные новые файлы: `tests/module/frozen-consumer-input.ts` владеет только
allowlisted historical input loading; `tests/module/first-live-update-guide.ts`
владеет bounded static assertions и их controls. Root соединяет оба со
`tests/module/packed-consumer.test.ts` и кратко уточняет existing maintenance
section в `docs/architecture/cooperative-operation-usage.md`. C author также
вносит ровно оговорённые wording corrections в `docs/tutorials/first-live-update.md`.

## 10. Review protocol: что проверяет каждый круг

**Round 1 — содержание и ownership.** Каждый пункт привязан к source, реально
наблюдённому пробелу и одному owner. Проверить варианты, scope, phase dependencies,
необходимость public API и цену решения. Найти дублирование и hidden product
work. Независимо проверить frozen archive и фактический composed profile.

**Round 2 — failure modes и исполнимость.** Мысленно и по source пройти неверный
package input, отсутствующий archive member, compiler failure, altered expected
JSON, Node mismatch, current caller evolution, immutable 0.1 refusal, failed
cleanup и interrupted CI. Проверить, что один negative не маскирует другой.
Не добавлять speculative mechanisms без observable acceptance.

**Round 3 — fresh implementer.** Reviewer получает исправленный plan и должен
однозначно назвать files, ownership, sequence, expected results и commands.
Закрыть двусмысленные слова «тот же», «совместим», «проверен», «текущий» точными
идентичностями и limits. После реализации провести такие же независимые source,
test-oracle и docs/evidence reviews; найденные defects исправить до merge.

Reviewer не присваивает GitHub APPROVED от другого человека. Record фиксирует
фактическую независимую agent review и применённый maintainer route отдельно.
Не назначать GitHub reviewers автоматически.

## 11. Матрица проверок и границы результатов

| Проверка | Успех | Что не следует из результата |
| --- | --- | --- |
| Docs Protocol find/new/context/check | Валидная metadata/reachability, no placeholders, source links | Полнота executable semantics Markdown |
| Existing compiler/FMS/topology/scope/typed/build | Не ослабленные native source gates на exact source | Product integration |
| B retained0.2 + fresh | Неизменные 305 TS lines, strict installed compile, actual useful observations | Любой исторический caller, all-version ABI или LTS |
| B legacy negative | Только ожидаемый TS2339, installation/ordinary lane успешны | Непригодность legacy ordinary API |
| C positive + altered input/result controls | Связаны известные tutorial coordinates/recipe/result | HTTPS availability или исполнение произвольной команды |
| Published reader | Actual pinned HTTPS input, empty consumer, exact archive inventory/lock и полезное выполнение | Независимое исследование DX человеком |
| Existing full native CI | Все selected exact Node lanes и native profiles PASS; zero fail/cancel/skip/TODO | Unlimited history, 500-member coherent graph, hostile-code sandbox |
| Final main | Actual merged source, applicable successful push checks, evidence input join | Public npm publication |

Локальная exact среда сначала подтверждается командами version/readback.
Нельзя назвать Node 24.24.0 проверкой cohort 24.22.3 или изменить engine policy для
прохождения теста. Native CI остаётся нормальным способом выполнить оба
выбранных runtime и Linux/Chromium/PostgreSQL/Electron prerequisites. Очередь и
running — ожидание результата, не blocker и не повод ослаблять required checks.

Focused local sequence на actual selected runtime:

```sh
pnpm docs:context --consumer . --profile docs.config.yaml
pnpm docs:protocol:check
pnpm run quality:typed
pnpm run build
node --test tests/module/packed-consumer.test.ts
```

Existing composed case выполняется командой
`node --test tests/module/composed-e2e.test.ts` после prerequisites из
[его owning README](../../tests/qualification/composed-document/README.md#isolated-build-and-execution).
Этот scenario уже входит в full CI, дополнительная дублирующая local campaign
для одной documentation table не нужна. Полный `pnpm check`
выполняется при actual prerequisites; недоступный native prerequisite должен
быть покрыт штатным exact-head CI, а не mock или skipped test. После достаточной
проверки не расширять campaign без конкретного оставшегося риска.

## 12. Доставка и merge

Один Draft PR от указанного main. Каждый полезный commit сразу публикуется.
Source commits проверяются по raw author/committer identity; актуальная owner
connection и effective ruleset permission читаются отдельно. Наличие Git author
name не доказывает полномочия. Действующее owner поручение разрешает merge после
обязательных gates; protection и required checks сохраняются.

До merge: окончательный source review, отсутствие незакрытых material findings,
полный source commit list, точный head/base, successful required identity/native/
admission checks, successful selected campaigns и published replay. Если replay
проверял предыдущий reviewed commit, изменённые с тех пор executable inputs
сверяются побайтно; при материальном отличии повторяется affected replay.

Merge использует полный `expected_head_sha` и Conventional Commit summary/body.
После merge проверить actual squash tree/identity/message и успешные resulting
main runs. Receipt публиковать conversation comment на PR. Не редактировать
merged PR body ради receipt: ранее shared identity workflow на `edited` event
поставил pending, затем отказал уже закрытому PR. Это известное cross-owner
workflow поведение, не основание менять LMU protection или рисовать status.

## 13. Оценка всего выбранного increment

| Часть | Production P | Maintained tests T | Docs | Engineer-days / confidence |
| --- | --- | --- | --- | --- |
| A/D navigation и filled profile | 0 | 0 | 75–150 LOC | 0.5–1 / 8 |
| B frozen root caller | 0 | 90–170 LOC | 20–45 LOC | 0.75–1.5 / 7 |
| C bounded tutorial guard/controls | 0 | 65–140 LOC | 15–35 LOC | 0.5–1 / 7 |
| Review, native/published evidence и delivery | 0 | 0–30 integration LOC | ledger/plan по потребности | 0.5–1.5 / 6 |

Итого ориентир **155–340 maintained test/integration LOC**, **0 core LOC**, **0
новых frozen source LOC**, 110–230 обычных docs LOC плюс этот plan/review ledger.
Оценка срока 2.25–5 engineer-days не включает очереди или ожидание реального
human trial. Actual diff может отличаться; превышение диапазона требует
объяснить конкретный necessary behavior, а не сокращать проверки или прятать
строки в generated helpers. Повторная полная comparison research не входит.

## 14. Отдельные acceptance и stop rules

Human first-use [#46](https://github.com/agent-teams-ai/live-module-updates/issues/46)
остаётся отдельным открытым acceptance. Свежий агент способен проверить
воспроизводимость и неудобную навигацию, но не заменяет человека, ранее не
знакомого с проектом. Не рекрутировать и не отправлять сообщения без полномочия.
Все A–D изменения и native/published проверки выполняются независимо от #46.

Массовое внедрение требует у каждого принимающего проекта своего профиля,
actual authority/state/effect/native evidence и выбранных finite budgets.
Этот increment уменьшает дублирование и риск regression до такого внедрения;
он не снимает эти обязанности. Текущая finite history, accepted E2 renewal,
PG durable caps и удержание незавершённого A сохраняют прежние owner contracts.
Не начинать новую lifecycle architecture под видом документационного пробела.

Если найден настоящий core defect, зафиксировать воспроизводимый safe failing
consumer, оценить минимальный scope и обновить plan до реализации. Если выяснится,
что improvement только косметический и не помогает ни одному acceptance,
исключить его с объяснением. Не создавать tests для проверки собственного prose
format без связи с важным package/consumer contract.

## 15. Review и execution ledger

| Этап | Source / результат | Исправления / следующий критерий |
| --- | --- | --- |
| Baseline audit | main `0aad58c4…`; current owner/rules и exact published evidence прочитаны | Implementation не заявлена |
| Plan round 1 | Три независимых contracts / guide / DX reviews; 0 P1, 9 P2 исправлены | Разделены frozen emit dirs; original-input join и declaration inventory; vendor/law/caller controls; pinned-vs-rolling и immutable reader/main join; current cleanup и concrete state/effect profile |
| Plan round 2 | Три независимых failure/executability reviews; 0 P1, один новый P2 исправлен | Legacy control теперь явно `--noEmit --pretty false` / exit 1; уточнены три static-vs-runtime формулировки C и exact commands |
| Plan round 3 | Три fresh-implementer readthrough PASS, material findings 0 | DX/C проверили `9e9bad0a…`, B после final noEmit/minimal-JS/path уточнений — `613e9f26…`; файлы, commands, static/runtime distinctions и exact delivery join определены |
| Implementation B/C/A/D | Реализованы; local Node 26.12.1 / TS 7.0.2: Docs, fast/typed source gates, build и packed consumer PASS | B: historical useful native/compiled результаты fresh+retained0.2, exact legacy rejection; C: actual observations, четыре controls; A/D: ссылки и concrete profile |
| Implementation review rounds 1–2 | Source cross-review и повторный contracts pass PASS; два независимых reader-byte reviews PASS; незакрытых P1/P2 нет | Первый pass нашёл два P2, исправленные до source CI: full compiler inventory включает `.d.mts`/`.d.cts`; raw stdout сохраняется до JSON parse; C controls ограничены owning recipe, не prose |
| Implementation/evidence round 3 | Независимый native ZIP/source audit и closure review PASS, открытых P1/P2 нет | Проверены provider→ZIP→original members→source/runtime joins, locks, compiler inputs, archived expected JSON, scope и LOC. Уточнена одна фраза evidence: legacy receipt хранит rejecting diagnostic, positive receipts — declarations/runtime stdout |
| Source hosted CI | `2b1da7b0…`, [run 48914484887](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48914484887), attempt 1: Node 24.22.3 и 26.12.1 — по 159/159, zero fail/cancel/skip/TODO; aggregate PASS | B fresh/retained0.2 и genuine0.1 rejection; C seven checks/four controls; полный existing native campaign. Portable, admission, identity и analysis также PASS |
| Published reader | Actual HTTPS replay guide на `2b1da7b0…`, Node 26.12.1 / npm 11.21.3, четыре literal shell blocks PASS | Empty consumer/cache; 41 installed files; useful result и 8 authority laws; 115-file sealed bundle. Optional `npm ci`, Node24 reader и human trial не заявлены |
| Final-head checks | Следующий обязательный delivery gate после evidence retention | Executable/guide input join с reviewed source, actual final-head checks; receipt — PR #68 Conversation |
| Merge + resulting main | Последующий обязательный delivery gate | Actual squash source/identity/message, successful selected main checks и published-input byte join; receipt — PR #68 Conversation |

Первый локальный запуск fast gate правильно отказал из-за symlink на
`node_modules` соседнего checkout: installed lint config выходил за consumer
root. Обычная frozen installation внутри текущего root переиспользовала 155
пакетов из store без изменения lock/pins; повторный gate прошёл без исключений
или ослабления policy. Это исправление локального окружения, не дефект core.
Полный native Linux/Chromium/PostgreSQL/Electron campaign принадлежит штатному
CI обоих выбранных Node, а локальный packed run не выдаётся за него.

[Dated source evidence](../research/evidence/lmu-dx-compatibility-20261212/README.md)
сохраняет исходные provider receipts/logs и реальный published reader; его
идентичности не переименовываются в evidence будущего final head или main.
Original design notes, три plan review rounds и implementation/evidence reports
сохранены в указанном evidence directory как checksum-verified `reviews.tar.xz`.
Actual test/helper diff: **290 added / 11 removed lines**, net 279; core 0,
new frozen caller lines 0. Диапазон §13 соблюдён. Последующий evidence-only
commit меняет только этот ledger и сохранение наблюдений; финальный delivery
receipt в Conversation позволяет закрыть фактический merge/main без цикла
коммитов, которые должны были бы заранее предсказать собственный CI.

## 16. Источники для исполнителя

- [Packed installed harness](../../tests/module/packed-consumer.test.ts) и
  [общие pack/compiler/evidence helpers](../../tests/module/pack-operation.ts).
- [Current tutorial](../tutorials/first-live-update.md),
  [исторический published reader](../research/evidence/lmu-retained-current-delivery-20261211/published-reader.md)
  и его sealed packet/manifest из §5.
- [Retained 0.2 original artifact](../../tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/README.md),
  [legacy 0.1](../../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md).
- [Composed reference](../../tests/qualification/composed-document/README.md),
  [portable author route](../../tests/qualification/portable-document/README.md),
  [consumer profile fields](../architecture/agent-module-reference.md#declare-the-consumer-profile-before-implementing-its-adapter).
- [Native workflow](../../.github/workflows/ci.yml),
  [portable workflow](../../.github/workflows/portable-document-qualification.yml),
  [current owner governance](https://github.com/agent-teams-ai/.github/blob/main/GOVERNANCE.md#github-plugin-merge-route).

Для воспроизведения именно плановой исходной точки использовать эти же paths
на commit `0aad58c4b098cf96c084470a8d37acbb7f4b7caf`. Для реализации и review
читать actual working source: относительные ссылки намеренно ведут к его
owning files, а не к искусственно навсегда замороженному коду.
