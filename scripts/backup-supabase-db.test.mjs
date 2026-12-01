import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  MAGIC, HEADER_BYTES, IV_BYTES, parseArgs, backupFileName, checksumLine, assertConnectionString,
  parseKey, redact, parsePgDumpMajor, encryptBuffer, decryptFileToFile, sha256File, UsageError,
} from './backup-supabase-db.mjs';

const script = fileURLToPath(new URL('./backup-supabase-db.mjs', import.meta.url));
// Synthetic, non-working values only.
const FAKE_URL = 'postgresql://postgres.fakeref:FakePassw0rd!x@aws-0-fake.pooler.example.invalid:5432/postgres';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'nilaza-backup-test-'));

test('parseArgs accepts the three commands and rejects anything else', () => {
  assert.deepEqual(parseArgs(['backup', '--out-dir', 'out']), { command: 'backup', options: { '--out-dir': 'out' } });
  assert.deepEqual(parseArgs(['decrypt', '--in', 'a', '--out', 'b']).options, { '--in': 'a', '--out': 'b' });
  assert.equal(parseArgs(['keygen', '--out', 'k']).command, 'keygen');
  assert.throws(() => parseArgs([]), UsageError);
  assert.throws(() => parseArgs(['restore']), UsageError);
  assert.throws(() => parseArgs(['backup']), /Missing required option --out-dir/);
  assert.throws(() => parseArgs(['backup', '--out-dir']), /Missing value/);
  assert.throws(() => parseArgs(['backup', '--out-dir', 'a', '--out-dir', 'b']), /given twice/);
  assert.throws(() => parseArgs(['backup', '--db', 'x']), /Unknown option/);
});

test('parseArgs refuses a connection string on the command line without echoing it', () => {
  assert.throws(() => parseArgs(['backup', '--out-dir', FAKE_URL]), error => {
    assert.match(error.message, /SUPABASE_DB_URL/);
    assert.ok(!error.message.includes('FakePassw0rd'));
    return true;
  });
});

test('backupFileName is sortable UTC and safe for every file system', () => {
  assert.equal(backupFileName(new Date('2026-12-06T03:15:09.123Z')), 'nilaza-db-2026-12-06T031509Z.dump.aesgcm');
  assert.doesNotMatch(backupFileName(), /[:\\/ ]/);
  assert.throws(() => backupFileName(new Date('nope')), UsageError);
});

test('checksumLine matches sha256sum format', () => {
  const hex = 'a'.repeat(64);
  assert.equal(checksumLine(hex, 'x.aesgcm'), `${hex}  x.aesgcm\n`);
  assert.throws(() => checksumLine('abc', 'x'));
  assert.throws(() => checksumLine(hex, 'dir/x'));
});

test('assertConnectionString checks shape and never includes the value in errors', () => {
  assert.equal(assertConnectionString(` ${FAKE_URL} `), FAKE_URL);
  for (const bad of [undefined, '', 'not a url', 'https://example.invalid', 'postgresql://user@host.invalid/db']) {
    assert.throws(() => assertConnectionString(bad), error => {
      assert.ok(error instanceof UsageError);
      if (bad) assert.ok(!error.message.includes(bad));
      return true;
    });
  }
});

test('parseKey accepts hex or base64 of 32 bytes only', () => {
  const key = crypto.randomBytes(32);
  assert.ok(parseKey(key.toString('hex')).equals(key));
  assert.ok(parseKey(`${key.toString('base64')}\n`).equals(key));
  assert.ok(parseKey(key.toString('base64url')).equals(key));
  const short = crypto.randomBytes(16).toString('hex');
  for (const bad of [undefined, '', short, 'x'.repeat(64), crypto.randomBytes(31).toString('base64')]) {
    assert.throws(() => parseKey(bad), error => {
      if (bad) assert.ok(!error.message.includes(bad));
      return true;
    });
  }
});

test('redact removes the connection string, its parts, keys and any Postgres URI', () => {
  const key = crypto.randomBytes(32).toString('base64');
  const text = `pg_dump: error: connection to ${FAKE_URL} failed; password=FakePassw0rd!x host aws-0-fake.pooler.example.invalid key ${key} other postgres://u:p@h/d`;
  const out = redact(text, [FAKE_URL, key]);
  for (const leaked of ['FakePassw0rd', 'fakeref', 'pooler.example.invalid', key, 'u:p@h']) assert.ok(!out.includes(leaked), leaked);
  assert.match(out, /\[REDACTED\]/);
  assert.equal(redact('nothing secret here', [FAKE_URL]), 'nothing secret here');
});

test('parsePgDumpMajor reads the pg_dump version line', () => {
  assert.equal(parsePgDumpMajor('pg_dump (PostgreSQL) 17.6 (Ubuntu 17.6-1.pgdg24.04+1)'), 17);
  assert.equal(parsePgDumpMajor('pg_dump (PostgreSQL) 15.8'), 15);
  assert.throws(() => parsePgDumpMajor('psql 17'));
});

test('encryption round-trip restores exact bytes and the archive layout matches the rehearsal design', async () => {
  const dir = tmp();
  try {
    const key = crypto.randomBytes(32);
    const plaintext = crypto.randomBytes(200_000);
    const archive = path.join(dir, 'a.aesgcm');
    const result = await encryptBuffer(plaintext, archive, key);
    const bytes = fs.readFileSync(archive);
    assert.equal(result.plaintextBytes, plaintext.length);
    assert.equal(result.encryptedBytes, plaintext.length + HEADER_BYTES);
    assert.equal(result.sha256, (await sha256File(archive)).sha256);
    assert.ok(bytes.subarray(0, MAGIC.length).equals(MAGIC));
    assert.ok(!bytes.includes(plaintext.subarray(0, 64)), 'plaintext must not appear in the archive');
    const out = path.join(dir, 'a.dump');
    await decryptFileToFile(archive, out, key);
    assert.ok(fs.readFileSync(out).equals(plaintext));
    await assert.rejects(decryptFileToFile(archive, out, key), /already exists/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('decrypt rejects wrong key, changed bytes, changed tag and truncation, leaving no output', async () => {
  const dir = tmp();
  try {
    const key = crypto.randomBytes(32);
    const archive = path.join(dir, 'a.aesgcm');
    await encryptBuffer(Buffer.from('synthetic dump bytes '.repeat(500)), archive, key);
    const original = fs.readFileSync(archive);
    const cases = {
      'wrong key': [original, crypto.randomBytes(32)],
      'changed ciphertext': [(() => { const b = Buffer.from(original); b[b.length - 1] ^= 1; return b; })(), key],
      'changed tag': [(() => { const b = Buffer.from(original); b[MAGIC.length + IV_BYTES] ^= 1; return b; })(), key],
      'truncated body': [original.subarray(0, original.length - 10), key],
      'truncated header': [original.subarray(0, 20), key],
      'unknown format': [Buffer.concat([Buffer.from('X'), original.subarray(1)]), key],
    };
    for (const [name, [bytes, candidate]] of Object.entries(cases)) {
      const input = path.join(dir, `${name}.aesgcm`);
      const out = path.join(dir, `${name}.dump`);
      fs.writeFileSync(input, bytes);
      await assert.rejects(decryptFileToFile(input, out, candidate), name);
      assert.ok(!fs.existsSync(out) && !fs.existsSync(`${out}.partial`), `${name} left output behind`);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('CLI: missing secrets fail with a plain message and no value; keygen writes a usable key without printing it', () => {
  const dir = tmp();
  try {
    const env = { ...process.env, SUPABASE_DB_URL: '', BACKUP_ENCRYPTION_KEY: '' };
    const missing = spawnSync(process.execPath, [script, 'backup', '--out-dir', dir], { env, encoding: 'utf8' });
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /SUPABASE_DB_URL is not set/);
    const badKey = spawnSync(process.execPath, [script, 'backup', '--out-dir', dir], {
      env: { ...env, SUPABASE_DB_URL: FAKE_URL, BACKUP_ENCRYPTION_KEY: 'too-short-secret' }, encoding: 'utf8',
    });
    assert.equal(badKey.status, 1);
    assert.ok(!`${badKey.stdout}${badKey.stderr}`.includes('FakePassw0rd'));
    assert.ok(!`${badKey.stdout}${badKey.stderr}`.includes('too-short-secret'));
    assert.deepEqual(fs.readdirSync(dir), []);

    const keyFile = path.join(dir, 'key.txt');
    const gen = spawnSync(process.execPath, [script, 'keygen', '--out', keyFile], { encoding: 'utf8' });
    assert.equal(gen.status, 0);
    const keyText = fs.readFileSync(keyFile, 'utf8').trim();
    assert.equal(parseKey(keyText).length, 32);
    assert.ok(!gen.stdout.includes(keyText));
    const again = spawnSync(process.execPath, [script, 'keygen', '--out', keyFile], { encoding: 'utf8' });
    assert.equal(again.status, 1, 'keygen must not overwrite an existing key');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
