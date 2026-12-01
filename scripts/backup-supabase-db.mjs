// Encrypted backup of the Supabase Postgres database (lot D1a).
//
// Commands:
//   backup  --out-dir <dir>              pg_dump (custom format) streamed straight into AES-256-GCM;
//                                        the plain dump never touches the disk.
//   decrypt --in <file.aesgcm> --out <file.dump>
//                                        authenticated decrypt for a restore rehearsal.
//   keygen  --out <file>                 writes a new random key to a file (never printed).
//
// Environment (values are never printed):
//   SUPABASE_DB_URL        connection string, read only by `backup`
//   BACKUP_ENCRYPTION_KEY  32-byte key as 64 hex characters or base64
//   PG_DUMP_PATH           optional pg_dump binary (default: pg_dump on PATH)
//   PG_DUMP_MAJOR          optional expected pg_dump major version (default 17, see supabase/config.toml)
//
// Archive layout follows scripts/rehearse-encrypted-recovery.mjs:
//   magic | 12-byte IV | 16-byte GCM tag | ciphertext, with a fixed scope string as AAD.
// Output is limited to the encrypted file size and its SHA-256 checksum.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { pipeline } from 'node:stream/promises';
import { Readable, Transform, Writable } from 'node:stream';
import { pathToFileURL } from 'node:url';

export const MAGIC = Buffer.from('NILAZA_DB_BACKUP_GCM_V1\0');
export const SCOPE = Buffer.from('nilaza-supabase-db-backup:v1');
export const IV_BYTES = 12;
export const TAG_BYTES = 16;
export const HEADER_BYTES = MAGIC.length + IV_BYTES + TAG_BYTES;
export const DEFAULT_PG_MAJOR = 17;

const COMMANDS = {
  backup: ['--out-dir'],
  decrypt: ['--in', '--out'],
  keygen: ['--out'],
};

export class UsageError extends Error {
  constructor(message) { super(message); this.name = 'UsageError'; }
}

export function parseArgs(argv) {
  const [command, ...rest] = argv;
  if (!command || !Object.hasOwn(COMMANDS, command)) {
    throw new UsageError(`Command must be one of: ${Object.keys(COMMANDS).join(', ')}`);
  }
  const allowed = COMMANDS[command];
  const options = {};
  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i];
    const value = rest[i + 1];
    if (!allowed.includes(flag)) throw new UsageError(`Unknown option for ${command}: ${String(flag).slice(0, 40)}`);
    if (Object.hasOwn(options, flag)) throw new UsageError(`Option given twice: ${flag}`);
    if (value === undefined || value === '' || value.startsWith('--')) throw new UsageError(`Missing value for ${flag}`);
    if (/^postgres(ql)?:\/\//i.test(value)) throw new UsageError('Connection strings are read from SUPABASE_DB_URL, never from arguments');
    options[flag] = value;
  }
  for (const flag of allowed) if (!options[flag]) throw new UsageError(`Missing required option ${flag}`);
  return { command, options };
}

export function backupFileName(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) throw new UsageError('Invalid date');
  const stamp = date.toISOString().replace(/\.\d{3}Z$/, 'Z').replace(/:/g, '');
  return `nilaza-db-${stamp}.dump.aesgcm`;
}

export function checksumLine(hex, fileName) {
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error('Checksum must be 64 lowercase hex characters');
  if (path.basename(fileName) !== fileName) throw new Error('Checksum file name must not contain a directory');
  return `${hex}  ${fileName}\n`;
}

// Checks shape only; the message never contains the value.
export function assertConnectionString(value) {
  if (typeof value !== 'string' || value.trim() === '') throw new UsageError('SUPABASE_DB_URL is not set');
  let url;
  try { url = new URL(value.trim()); } catch { throw new UsageError('SUPABASE_DB_URL is not a valid URL'); }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new UsageError('SUPABASE_DB_URL must start with postgresql://');
  if (!url.hostname) throw new UsageError('SUPABASE_DB_URL has no host');
  if (!url.password) throw new UsageError('SUPABASE_DB_URL has no password part');
  return value.trim();
}

// Accepts 64 hex characters or base64 of exactly 32 bytes. Never echoes the input.
export function parseKey(value) {
  if (typeof value !== 'string' || value.trim() === '') throw new UsageError('BACKUP_ENCRYPTION_KEY is not set');
  const text = value.trim();
  if (/^[0-9a-fA-F]{64}$/.test(text)) return Buffer.from(text, 'hex');
  if (/^[A-Za-z0-9+/]{43}=?$/.test(text) || /^[A-Za-z0-9_-]{43}$/.test(text)) {
    const bytes = Buffer.from(text, text.includes('-') || text.includes('_') ? 'base64url' : 'base64');
    if (bytes.length === 32) return bytes;
  }
  throw new UsageError('BACKUP_ENCRYPTION_KEY must be 32 bytes as 64 hex characters or base64');
}

// Removes known secret values and any Postgres URI from text before it is shown.
export function redact(text, secrets = []) {
  let out = String(text ?? '');
  for (const secret of secrets) {
    if (typeof secret !== 'string' || secret.length < 4) continue;
    out = out.split(secret).join('[REDACTED]');
    try {
      const url = new URL(secret);
      for (const part of [url.password, decodeURIComponent(url.password), url.username, url.hostname]) {
        if (part && part.length >= 4) out = out.split(part).join('[REDACTED]');
      }
    } catch { /* not a URL */ }
  }
  out = out.replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, 'postgresql://[REDACTED]');
  out = out.replace(/(password\s*=\s*)\S+/gi, '$1[REDACTED]');
  return out;
}

export function parsePgDumpMajor(versionText) {
  const match = /pg_dump \(PostgreSQL\) (\d+)(?:\.\d+)?/.exec(String(versionText));
  if (!match) throw new Error('Could not read the pg_dump version');
  return Number(match[1]);
}

// Streams plaintext from `source` into `outPath` as an authenticated archive.
// Returns sizes and the SHA-256 of the encrypted file.
export async function encryptStreamToFile(source, outPath, key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new Error('Key must be 32 bytes');
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(SCOPE);
  const fd = fs.openSync(outPath, 'wx', 0o600);
  let ok = false;
  let plaintextBytes = 0;
  try {
    // Tag slot is written after final(); header layout matches the rehearsal script.
    fs.writeSync(fd, Buffer.concat([MAGIC, iv, Buffer.alloc(TAG_BYTES)]));
    let position = HEADER_BYTES;
    const counter = new Transform({
      transform(chunk, _enc, done) { plaintextBytes += chunk.length; done(null, chunk); },
    });
    const sink = new Writable({
      write(chunk, _enc, done) {
        try { fs.writeSync(fd, chunk, 0, chunk.length, position); position += chunk.length; done(); }
        catch (error) { done(error); }
      },
    });
    await pipeline(source, counter, cipher, sink);
    fs.writeSync(fd, cipher.getAuthTag(), 0, TAG_BYTES, MAGIC.length + IV_BYTES);
    fs.fsyncSync(fd);
    ok = true;
  } finally {
    fs.closeSync(fd);
    if (!ok) fs.rmSync(outPath, { force: true });
  }
  const { sha256, bytes } = await sha256File(outPath);
  return { encryptedBytes: bytes, plaintextBytes, sha256 };
}

export async function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  let bytes = 0;
  await pipeline(fs.createReadStream(filePath), new Writable({
    write(chunk, _enc, done) { hash.update(chunk); bytes += chunk.length; done(); },
  }));
  return { sha256: hash.digest('hex'), bytes };
}

// Decrypts to `<outPath>.partial` and renames only after GCM authentication succeeds.
export async function decryptFileToFile(inPath, outPath, key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new Error('Key must be 32 bytes');
  if (fs.existsSync(outPath)) throw new UsageError('Output file already exists; choose a new name');
  const size = fs.statSync(inPath).size;
  if (size < HEADER_BYTES) throw new Error('Archive is truncated');
  const header = Buffer.alloc(HEADER_BYTES);
  const fd = fs.openSync(inPath, 'r');
  try { fs.readSync(fd, header, 0, HEADER_BYTES, 0); } finally { fs.closeSync(fd); }
  if (!header.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('Unknown archive format');
  const iv = header.subarray(MAGIC.length, MAGIC.length + IV_BYTES);
  const tag = header.subarray(MAGIC.length + IV_BYTES, HEADER_BYTES);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(SCOPE);
  decipher.setAuthTag(tag);
  const partial = `${outPath}.partial`;
  try {
    await pipeline(
      fs.createReadStream(inPath, { start: HEADER_BYTES }),
      decipher,
      fs.createWriteStream(partial, { flags: 'wx', mode: 0o600 }),
    );
  } catch (error) {
    fs.rmSync(partial, { force: true });
    throw new Error('Decryption failed: wrong key, changed file or truncated file', { cause: error });
  }
  fs.renameSync(partial, outPath);
  return { plaintextBytes: fs.statSync(outPath).size };
}

export async function encryptBuffer(plaintext, outPath, key) {
  return encryptStreamToFile(Readable.from([plaintext]), outPath, key);
}

function pgDumpBinary() {
  return process.env.PG_DUMP_PATH?.trim() || 'pg_dump';
}

function checkPgDumpVersion(binary, expectedMajor) {
  const result = spawnSync(binary, ['--version'], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error('pg_dump was not found or did not start');
  const major = parsePgDumpMajor(result.stdout);
  if (major < expectedMajor) throw new Error(`pg_dump ${major} is older than the database (${expectedMajor}); install postgresql-client-${expectedMajor}`);
  return major;
}

async function runBackup(outDir) {
  const connection = assertConnectionString(process.env.SUPABASE_DB_URL);
  const key = parseKey(process.env.BACKUP_ENCRYPTION_KEY);
  const secrets = [connection, process.env.BACKUP_ENCRYPTION_KEY.trim()];
  const expectedMajor = Number(process.env.PG_DUMP_MAJOR || DEFAULT_PG_MAJOR);
  const binary = pgDumpBinary();
  const major = checkPgDumpVersion(binary, expectedMajor);
  fs.mkdirSync(outDir, { recursive: true });
  const fileName = backupFileName();
  const outPath = path.join(outDir, fileName);
  const started = Date.now();
  // The connection string goes to pg_dump through --dbname only; its stderr is redacted
  // before anything is shown. stdout is the custom-format archive and goes straight into the cipher.
  const child = spawn(binary, ['--format=custom', '--no-password', `--dbname=${connection}`], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, SUPABASE_DB_URL: '', BACKUP_ENCRYPTION_KEY: '', PGCONNECT_TIMEOUT: '30' },
  });
  let stderr = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', chunk => { if (stderr.length < 20000) stderr += chunk; });
  const exited = new Promise(resolve => child.on('close', code => resolve(code)));
  let result;
  try {
    result = await encryptStreamToFile(child.stdout, outPath, key);
  } catch (error) {
    child.kill();
    await exited;
    throw new Error(`Encryption stream failed: ${redact(error.message, secrets)}`);
  } finally {
    key.fill(0);
  }
  const code = await exited;
  if (code !== 0 || result.plaintextBytes === 0) {
    fs.rmSync(outPath, { force: true });
    const detail = redact(stderr.trim().split('\n').slice(-5).join('\n'), secrets);
    throw new Error(`pg_dump failed (exit ${code}). ${detail}`);
  }
  fs.writeFileSync(`${outPath}.sha256`, checksumLine(result.sha256, fileName), { flag: 'wx' });
  const summary = {
    file: fileName,
    encryptedBytes: result.encryptedBytes,
    sha256: result.sha256,
    pgDumpMajor: major,
    elapsedSeconds: Math.round((Date.now() - started) / 1000),
  };
  console.log(JSON.stringify(summary));
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
      `### Nilaza DB backup\n\n| File | Encrypted size (bytes) | SHA-256 |\n|---|---|---|\n| \`${fileName}\` | ${result.encryptedBytes} | \`${result.sha256}\` |\n`);
  }
}

async function runDecrypt(inPath, outPath) {
  const key = parseKey(process.env.BACKUP_ENCRYPTION_KEY);
  try {
    const { plaintextBytes } = await decryptFileToFile(inPath, outPath, key);
    console.log(JSON.stringify({ status: 'DECRYPTED', out: outPath, plaintextBytes }));
  } finally {
    key.fill(0);
  }
}

function runKeygen(outPath) {
  const key = crypto.randomBytes(32);
  try {
    fs.writeFileSync(outPath, `${key.toString('base64')}\n`, { flag: 'wx', mode: 0o600 });
  } finally {
    key.fill(0);
  }
  console.log(JSON.stringify({ status: 'KEY_WRITTEN', out: outPath, note: 'Key is in the file only; it was not printed.' }));
}

export async function main(argv = process.argv.slice(2)) {
  const { command, options } = parseArgs(argv);
  if (command === 'backup') return runBackup(options['--out-dir']);
  if (command === 'decrypt') return runDecrypt(options['--in'], options['--out']);
  return runKeygen(options['--out']);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => {
    const secrets = [process.env.SUPABASE_DB_URL, process.env.BACKUP_ENCRYPTION_KEY].filter(Boolean);
    console.error(`backup-supabase-db: ${redact(error.message, secrets)}`);
    process.exitCode = 1;
  });
}
