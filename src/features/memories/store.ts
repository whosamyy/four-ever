import { Directory, File, Paths } from 'expo-file-system';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { migrateMemories, type MemoryKind } from './memory-schema';

export type Memory = {
  id: string;
  imagePath: string;
  createdAt: number;
  caption: string;
  theme: string;
  kind: MemoryKind;
};

const directoryName = 'memories';
const columns = 'id, image_path AS imagePath, created_at AS createdAt, caption, theme, kind';
let database: Promise<SQLiteDatabase> | undefined;
let writeQueue: Promise<unknown> = Promise.resolve();

async function initialize() {
  const db = await openDatabaseAsync('four-ever.db');
  try {
    const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    await migrateMemories(version?.user_version ?? 0, (sql) => db.execAsync(sql));
    return db;
  } catch (error) {
    await db.closeAsync().catch(() => undefined);
    throw error;
  }
}

function getDatabase() {
  database ??= initialize().catch((error: unknown) => {
    database = undefined;
    throw error;
  });
  return database;
}

// File copies and SQL writes are separate operations. Serialize mutations so
// two saves or a save and a delete cannot change the same file concurrently.
function write<T>(action: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(action);
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function listMemories() {
  const db = await getDatabase();
  return db.getAllAsync<Memory>(`SELECT ${columns} FROM memories ORDER BY created_at DESC, rowid DESC`);
}

export async function getMemory(id: string) {
  const db = await getDatabase();
  return db.getFirstAsync<Memory>(`SELECT ${columns} FROM memories WHERE id = ?`, id);
}

export function memoryImageUri(memory: Memory): string | null {
  const file = new File(Paths.document, memory.imagePath);
  return file.exists ? file.uri : null;
}

export function saveMemory(uri: string, caption: string, theme: string, kind: MemoryKind = 'png') {
  return write(async () => {
    const source = new File(uri);
    const id = (await source.digest('SHA-256')).toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(id)) throw new Error('Could not identify the generated memory');

    const existing = await getMemory(id);
    if (existing && memoryImageUri(existing)) return;

    const folder = new Directory(Paths.document, directoryName);
    folder.create({ idempotent: true, intermediates: true });
    const imagePath = existing?.imagePath ?? `${directoryName}/${id}.${kind}`;
    const image = new File(Paths.document, imagePath);
    const staging = new File(folder, `${id}.partial`);

    try {
      await source.copy(staging, { overwrite: true });
      await staging.move(image, { overwrite: true });
      if (!existing) {
        const db = await getDatabase();
        await db.runAsync(
          'INSERT INTO memories (id, image_path, created_at, caption, theme, kind) VALUES (?, ?, ?, ?, ?, ?)',
          id, imagePath, Date.now(), caption, theme, kind
        );
      }
    } catch (error) {
      // Try to remove incomplete files without hiding the original error.
      for (const file of [staging, image]) {
        try {
          if (file.exists) file.delete();
        } catch {
          // A later save can overwrite an abandoned file for this strip.
        }
      }
      throw error;
    }
  });
}

export function deleteMemory(id: string) {
  return write(async () => {
    const memory = await getMemory(id);
    if (!memory) return;

    const file = new File(Paths.document, memory.imagePath);
    if (file.exists) file.delete();
    const db = await getDatabase();
    await db.runAsync('DELETE FROM memories WHERE id = ?', id);
  });
}
