import assert from "node:assert/strict";
import { execFile, execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFile, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { observeProcess, type LineProcess } from "./process-fixture.ts";

export interface PgConnection { readonly bin: string; readonly socket: string; readonly database: string; readonly user: string }
type Variables = Readonly<Record<string, string>>;
const outputLimit = 1_048_576;

function argumentsFor(connection: PgConnection, variables: Variables): string[] {
  const entries = Object.entries(variables);
  assert.ok(entries.every(([name]) => /^[a-z][a-z0-9_]*$/i.test(name)), "invalid psql variable name");
  return ["--no-psqlrc", "--no-password", "--quiet", "--tuples-only", "--no-align",
    "--host", connection.socket, "--port", "5432", "--username", connection.user, "--dbname", connection.database,
    ...entries.flatMap(([name, value]) => ["--set", name + "=" + value]), "--set", "ON_ERROR_STOP=1"];
}
function environment(): NodeJS.ProcessEnv {
  // No inherited service/options/password may redirect this disposable owner.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("PG")));
  return { ...env, PGCONNECT_TIMEOUT: "5", PGCLIENTENCODING: "UTF8", LC_ALL: "C" };
}
export interface SqlCommand { readonly pid: number; readonly completed: Promise<string> }

/** No callback/result is fabricated when psql loses its reply or exits. */
export function startSql(connection: PgConnection, text: string, variables: Variables = {}): SqlCommand {
  const result = Promise.withResolvers<string>();
  let inputFailure: Error | undefined;
  const child = execFile(join(connection.bin, "psql"), argumentsFor(connection, variables), {
    env: environment(), encoding: "utf8", maxBuffer: outputLimit,
  }, (cause, stdout) => {
    if (cause) { result.reject(cause); }
    else if (inputFailure) { result.reject(inputFailure); }
    else { result.resolve(stdout.trim()); }
  });
  // Retain the original rejection while the Host reports this actual PID.
  void result.promise.catch(() => null);
  child.stdin?.on("error", cause => { inputFailure = cause; });
  child.stdin?.end(text + "\n");
  assert.ok(child.pid !== undefined, "psql could not start; a real PostgreSQL 19.0 client is required");
  return { pid: child.pid, completed: result.promise };
}
export async function sql(connection: PgConnection, text: string, variables: Variables = {}): Promise<string> {
  return await startSql(connection, text, variables).completed;
}
/** Independent native connection for the existing synchronous law observations. */
export function sqlSync(connection: PgConnection, text: string, variables: Variables = {}): string {
  return execFileSync(join(connection.bin, "psql"), argumentsFor(connection, variables), {
    input: text + "\n", env: environment(), encoding: "utf8", maxBuffer: outputLimit,
  }).trim();
}
export interface SqlSession extends Omit<LineProcess, "send" | "signal"> {
  readonly sendSql: (text: string) => Promise<void>;
}
/** Explicit transaction barriers. close joins psql, never asserts backend absence. */
export async function openSqlSession(connection: PgConnection): Promise<SqlSession> {
  const native = await observeProcess(spawn(join(connection.bin, "psql"), argumentsFor(connection, {}), {
    env: environment(), stdio: ["pipe", "pipe", "pipe"],
  }));
  return { ...native, sendSql: text => native.send(text + "\n") };
}

async function command(file: string, args: readonly string[]): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    execFile(file, args, { env: environment(), encoding: "utf8", maxBuffer: outputLimit },
      (cause, stdout) => { if (cause) { reject(cause); } else { resolve(stdout.trim()); } });
  });
}
export interface PostgresCluster {
  readonly directory: string;
  readonly connection: PgConnection;
  readonly versions: Readonly<Record<string, string>>;
  readonly log: () => Promise<string>;
  readonly close: () => Promise<void>;
}
async function stopCluster(bin: string, data: string): Promise<void> {
  const status = spawnSync(join(bin, "pg_ctl"), ["status", "--pgdata", data], { env: environment(), encoding: "utf8" });
  if (status.error) { throw status.error; }
  if (status.status === 3) { return; }
  assert.equal(status.status, 0, "cannot determine private PostgreSQL custody: " + status.stderr);
  await command(join(bin, "pg_ctl"), ["stop", "--pgdata", data, "--mode=fast", "--wait", "--timeout=20"]);
}

/** One real, durable, socket-only PG19.0 cluster; no fallback or missing-tool skip. */
export async function startPostgres(): Promise<PostgresCluster> {
  const bin = process.env["LMU_POSTGRES_BIN"] ?? "/usr/lib/postgresql/19/bin";
  const binaries = ["postgres", "psql", "initdb", "pg_ctl"];
  const versions: Record<string, string> = Object.fromEntries(await Promise.all(binaries.map(async name => {
    const version = await command(join(bin, name), ["--version"]);
    assert.match(version, /\(PostgreSQL\) 19\.0(?: |$)/, "the selected native reference requires PostgreSQL 19.0: " + name);
    return [name, version] as const;
  })));
  const root = await mkdtemp(join(tmpdir(), "lmu-pg-"));
  const data = join(root, "data"); const socket = join(root, "socket"); const logPath = join(root, "server.log");
  const connection: PgConnection = { bin, socket, database: "postgres", user: "lmu_owner" };
  let attemptedStart = false;
  let closed = false;
  try {
    await mkdir(socket, { mode: 0o700 });
    await command(join(bin, "initdb"), ["--pgdata", data, "--username", connection.user,
      "--auth-local=trust", "--auth-host=reject", "--encoding=UTF8", "--no-locale"]);
    await appendFile(join(data, "postgresql.conf"), "\nlisten_addresses = ''\nunix_socket_directories = '"
      + socket.replaceAll("'", "''") + "'\nunix_socket_permissions = 0700\nfsync = on\nfull_page_writes = on\nsynchronous_commit = on\n");
    attemptedStart = true;
    await command(join(bin, "pg_ctl"), ["start", "--pgdata", data, "--log", logPath, "--wait", "--timeout=20"]);
    const settings = await sql(connection, "SELECT current_setting('fsync'), current_setting('full_page_writes'), current_setting('synchronous_commit'), current_setting('listen_addresses');");
    assert.equal(settings, "on|on|on|", "real cluster durability or isolation settings differ");
    versions["serverVersionNumber"] = await sql(connection, "SELECT current_setting('server_version_num');");
    assert.equal(versions["serverVersionNumber"], "190000", "actual server differs from selected engine 19.0");
    versions["server"] = await sql(connection, "SELECT version();");
    return { directory: root, connection, versions, log: () => readFile(logPath, "utf8"),
      close: async () => {
        if (closed) { return; }
        await stopCluster(bin, data); await rm(root, { recursive: true, force: true }); closed = true;
      },
    };
  } catch (cause) {
    const serverLog = await readFile(logPath, "utf8").catch((logFailure: unknown) => "Server log unavailable: " + String(logFailure));
    const failure = new Error("Private PostgreSQL startup/qualification failed. Server log:\n" + serverLog, { cause });
    if (attemptedStart) {
      try { await stopCluster(bin, data); }
      catch (cleanup) { throw new AggregateError([failure, cleanup], "private PostgreSQL remains at " + root, { cause: cleanup }); }
    }
    await rm(root, { recursive: true, force: true });
    throw failure;
  }
}
