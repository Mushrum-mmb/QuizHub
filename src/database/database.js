
import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'quizhub.db';

let databasePromise = null;

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME)
      .then(async (db) => {
        await db.execAsync('PRAGMA foreign_keys = ON;');
        return db;
      })
      .catch((error) => {
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}
