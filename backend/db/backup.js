import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { backup } from 'node:sqlite';
import { db, DB_PATH } from './database.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BACKUPS_DIR = path.resolve(__dirname, '..', 'backups');
const MANIFEST_PATH = path.join(BACKUPS_DIR, 'manifest.json');

fs.mkdirSync(BACKUPS_DIR, { recursive: true });

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function readManifest() {
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch {
    return [];
  }
}

function writeManifest(entries) {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(entries, null, 2), 'utf8');
}

/**
 * Performs a safe, consistent online SQLite hot backup with SHA-256 integrity checksum
 * and automatic retention rotation (keeps the most recent N backups).
 */
export async function createDatabaseBackup(reason = 'manual') {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `bms-backup-${stamp}.sqlite`;
  const destPath = path.join(BACKUPS_DIR, filename);

  await backup(db, destPath);

  const stats = fs.statSync(destPath);
  const checksum = sha256File(destPath);
  const entry = {
    filename,
    reason,
    bytes: stats.size,
    sha256: checksum,
    createdAt: new Date().toISOString(),
  };

  let manifest = [entry, ...readManifest()];
  // Retention rotation: delete oldest backups beyond configured limit
  while (manifest.length > env.backupRetentionCount) {
    const expired = manifest.pop();
    const expiredPath = path.join(BACKUPS_DIR, path.basename(expired.filename));
    if (fs.existsSync(expiredPath)) {
      fs.unlinkSync(expiredPath);
    }
  }
  writeManifest(manifest);

  return entry;
}

export function listBackups() {
  return readManifest().map((entry) => {
    const filePath = path.join(BACKUPS_DIR, path.basename(entry.filename));
    const exists = fs.existsSync(filePath);
    const intact = exists ? sha256File(filePath) === entry.sha256 : false;
    return { ...entry, exists, intact };
  });
}

export function verifyBackupFile(filename) {
  // Prevent path traversal strictly via basename + manifest lookup
  const safeName = path.basename(filename);
  const manifest = readManifest();
  const entry = manifest.find((m) => m.filename === safeName);
  if (!entry) return { ok: false, error: 'Backup not found in manifest' };
  const filePath = path.join(BACKUPS_DIR, safeName);
  if (!fs.existsSync(filePath)) return { ok: false, error: 'Backup file missing on disk' };
  const intact = sha256File(filePath) === entry.sha256;
  return { ok: intact, entry, dbPath: DB_PATH };
}

let timerRef = null;
export function startBackupScheduler() {
  if (timerRef) return;
  const intervalMs = env.backupIntervalMinutes * 60 * 1000;
  // Create an initial startup snapshot if no backups exist yet
  if (readManifest().length === 0) {
    createDatabaseBackup('startup').catch((err) => {
      console.error('[backup] Startup snapshot failed:', err.message);
    });
  }
  timerRef = setInterval(() => {
    createDatabaseBackup('scheduled').catch((err) => {
      console.error('[backup] Scheduled backup failed:', err.message);
    });
  }, intervalMs);
  timerRef.unref?.();
}
