export type MemoryKind = 'png' | 'gif';

export const memoryMigrations = [
  `CREATE TABLE IF NOT EXISTS memories (
    id TEXT PRIMARY KEY NOT NULL,
    image_path TEXT UNIQUE NOT NULL,
    created_at INTEGER NOT NULL,
    caption TEXT NOT NULL,
    theme TEXT NOT NULL
  );`,
  `ALTER TABLE memories ADD COLUMN kind TEXT NOT NULL DEFAULT 'png' CHECK (kind IN ('png', 'gif'));`,
];

export async function migrateMemories(version: number, exec: (sql: string) => Promise<void>) {
  if (version >= memoryMigrations.length) return;
  const changes = memoryMigrations.slice(version).join('\n');
  await exec(`BEGIN;
    ${changes}
    PRAGMA user_version = ${memoryMigrations.length};
    COMMIT;`);
}
