import { createDatabaseBackup } from '../db/backup.js';

const entry = await createDatabaseBackup('cli-manual');
console.log('Database backup created successfully:');
console.log(JSON.stringify(entry, null, 2));
process.exit(0);
