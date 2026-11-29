import fs from 'node:fs';
import { ENV } from '../../config/environment.js';

export function reset_database(force: boolean): void {
  if (process.env.NODE_ENV === 'production' && !force) {
    console.error('refusing to wipe the database in production, add --force to do it anyway');
    process.exitCode = 1;
    return;
  }
  let removed = 0;
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${ENV.DATABASE_PATH}${suffix}`;
    if (fs.existsSync(file)) {
      fs.rmSync(file, { force: true });
      removed += 1;
    }
  }
  console.log(removed > 0 ? `database wiped: ${ENV.DATABASE_PATH}` : `nothing to wipe, no database at ${ENV.DATABASE_PATH}`);
  console.log('stop the backend before running this. run npm run seed to create the admin again.');
}
