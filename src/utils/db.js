import { openDB } from 'idb';

const DB_NAME = 'mediabiblio_db';
const DB_VERSION = 1;

let dbPromise;

export function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('photos')) {
          db.createObjectStore('photos');
        }
      },
    });
  }
  return dbPromise;
}

export async function savePhotoBlob(id, blob) {
  const db = await getDb();
  await db.put('photos', blob, id);
}

export async function getPhotoBlob(id) {
  const db = await getDb();
  return db.get('photos', id);
}

export async function deletePhotoBlob(id) {
  const db = await getDb();
  await db.delete('photos', id);
}

export async function getPhotoBlobUrl(id) {
  const blob = await getPhotoBlob(id);
  if (!blob) return null;
  return URL.createObjectURL(blob);
}
