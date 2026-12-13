/** Optional Linux single-host PostgreSQL authority. Ordinary imports remain platform-independent. */
export { openPostgresAuthorityStore } from "./features/update-operation/composition/create-postgres-host.ts";
export type {
  PostgresAuthorityStore, PostgresHostAttachOptions, PostgresHostAttachment, PostgresHostSession,
} from "./features/update-operation/composition/create-postgres-host.ts";
export type {
  ExclusiveProcessLock, PostgresAuthorityConnection, PostgresDomainOptions,
  PostgresHistoryLimits, PostgresHostCloseResult, PostgresHostSnapshot, PostgresOriginalLookup,
} from "./features/update-operation/adapters/postgres/contract.ts";
export type { DurableStatus } from "./features/update-operation/adapters/postgres/contract.ts";
