import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import ts from 'typescript';

import * as schema from '../src/features/memories/memory-schema.ts';
import { encodeLiveGif, gifTiming } from '../src/features/editor/live-gif.ts';

test('migration handles fresh and v1 databases and leaves old rows as PNG', async () => {
  for (const initialVersion of [0, 1]) {
    const db = new DatabaseSync(':memory:');
    try {
      if (initialVersion) {
        await schema.migrateMemories(0, async (sql) => {
          // Create the exact table as it existed before kind was introduced.
          assert.ok(sql.includes(schema.memoryMigrations[0]));
          db.exec(schema.memoryMigrations[0] + ' PRAGMA user_version = 1;');
        });
        db.prepare('INSERT INTO memories VALUES (?, ?, ?, ?, ?)').run('old', 'memories/old.png', 3, 'old caption', 'Cherry Pop');
      }
      await schema.migrateMemories(initialVersion, async (sql) => db.exec(sql));
      await schema.migrateMemories(2, async () => assert.fail('A current database should not migrate again'));
      assert.equal(db.prepare('PRAGMA user_version').get().user_version, 2);
      if (initialVersion) assert.deepEqual({ ...db.prepare('SELECT * FROM memories').get() }, {
        id: 'old', image_path: 'memories/old.png', created_at: 3, caption: 'old caption', theme: 'Cherry Pop', kind: 'png',
      });
      assert.throws(() => db.prepare('INSERT INTO memories VALUES (?, ?, ?, ?, ?, ?)')
        .run('bad', 'bad', 5, '', '', 'video'), /CHECK constraint failed/);
    } finally {
      db.close();
    }
  }
});

test('a saved GIF survives reopening storage, deduplicates and deletes without touching a PNG', async () => {
  const root = mkdtempSync(join(tmpdir(), 'four-ever-memories-'));
  const dbPath = join(root, 'test.db');
  const files = new Set();
  class Directory {
    constructor(...parts) { this.uri = join(...parts); }
    create() { mkdirSync(this.uri, { recursive: true }); }
  }
  class File {
    constructor(...parts) { this.uri = join(...parts.map((part) => part.uri ?? part)); }
    get exists() { return existsSync(this.uri); }
    async digest() { return createHash('sha256').update(readFileSync(this.uri)).digest('hex'); }
    async copy(to) { copyFileSync(this.uri, to.uri); }
    async move(to) { renameSync(this.uri, to.uri); this.uri = to.uri; }
    delete() { rmSync(this.uri); }
  }
  const source = new URL('../src/features/memories/store.ts', import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  function openStore() {
    const module = { exports: {} };
    const dependencies = {
      'expo-file-system': { File, Directory, Paths: { document: root } },
      './memory-schema': schema,
      'expo-sqlite': { async openDatabaseAsync() {
        const db = new DatabaseSync(dbPath);
        files.add(db);
        return {
          execAsync: async (sql) => db.exec(sql),
          getFirstAsync: async (sql, ...args) => db.prepare(sql).get(...args),
          getAllAsync: async (sql, ...args) => db.prepare(sql).all(...args),
          runAsync: async (sql, ...args) => db.prepare(sql).run(...args),
          closeAsync: async () => { db.close(); files.delete(db); },
        };
      } },
    };
    Function('require', 'module', 'exports', outputText)((id) => dependencies[id], module, module.exports);
    return module.exports;
  }
  function closeDatabases() {
    for (const db of files) db.close();
    files.clear();
  }

  try {
    const png = join(root, 'draft.png');
    const gif = join(root, 'draft.gif');
    writeFileSync(png, 'legacy PNG fixture');
    const sources = ['1', '2', '3', '4'];
    const bytes = await encodeLiveGif(sources, 2, 2, gifTiming('Classic Loop', 'Normal'),
      async (source) => new Uint8Array(16).fill(Number(source) * 40), new AbortController().signal);
    writeFileSync(gif, bytes);
    const initial = openStore();
    await initial.saveMemory(png, 'A strip', 'Classic Film');
    await Promise.all([initial.saveMemory(gif, 'A loop', 'Cherry Pop', 'gif'), initial.saveMemory(gif, 'A loop', 'Cherry Pop', 'gif')]);
    rmSync(gif);
    closeDatabases();

    const reopened = openStore();
    const items = await reopened.listMemories();
    assert.equal(items.length, 2);
    const animated = items.find(({ kind }) => kind === 'gif');
    const still = items.find(({ kind }) => kind === 'png');
    assert.equal(animated.caption, 'A loop');
    assert.match(animated.imagePath, /\.gif$/);
    assert.equal(Buffer.compare(readFileSync(reopened.memoryImageUri(animated)), Buffer.from(bytes)), 0);
    assert.match(still.imagePath, /\.png$/);
    const gifUri = reopened.memoryImageUri(animated);
    await reopened.deleteMemory(animated.id);
    assert.equal(existsSync(gifUri), false);
    assert.ok(reopened.memoryImageUri(still));
    assert.equal((await reopened.listMemories()).length, 1);
  } finally {
    closeDatabases();
    rmSync(root, { recursive: true, force: true });
  }
});
