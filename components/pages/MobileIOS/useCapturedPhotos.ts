import { useCallback, useEffect, useMemo, useState } from "react";

const DATABASE_NAME = "therealguster_mobile_ios";
const DATABASE_VERSION = 1;
const PHOTO_STORE = "captured_photos";

export type StoredPhoto = {
  blob: Blob;
  createdAt: number;
  id: string;
};

export type CapturedPhoto = StoredPhoto & {
  url: string;
};

const openDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(PHOTO_STORE)) {
        const store = database.createObjectStore(PHOTO_STORE, {
          keyPath: "id",
        });

        store.createIndex("createdAt", "createdAt");
      }
    };
  });

const readPhotos = async (): Promise<StoredPhoto[]> => {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(PHOTO_STORE, "readonly");
    const request = transaction.objectStore(PHOTO_STORE).getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      database.close();
      resolve(
        (request.result as StoredPhoto[]).sort(
          (a, b) => b.createdAt - a.createdAt
        )
      );
    };
  });
};

const writePhoto = async (photo: StoredPhoto): Promise<void> => {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(PHOTO_STORE, "readwrite");

    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.objectStore(PHOTO_STORE).put(photo);
  });
};

const removePhoto = async (id: string): Promise<void> => {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(PHOTO_STORE, "readwrite");

    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.objectStore(PHOTO_STORE).delete(id);
  });
};

const useCapturedPhotos = (): {
  addPhoto: (blob: Blob) => Promise<StoredPhoto>;
  capturedPhotos: CapturedPhoto[];
  deletePhoto: (id: string) => Promise<void>;
} => {
  const [storedPhotos, setStoredPhotos] = useState<StoredPhoto[]>([]);

  useEffect(() => {
    let active = true;

    readPhotos()
      .then((savedPhotos) => {
        if (active) setStoredPhotos(savedPhotos);
      })
      .catch(() => {
        if (active) setStoredPhotos([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const capturedPhotos = useMemo(
    () =>
      storedPhotos.map((photo) => ({
        ...photo,
        url: URL.createObjectURL(photo.blob),
      })),
    [storedPhotos]
  );

  useEffect(
    () => () => capturedPhotos.forEach(({ url }) => URL.revokeObjectURL(url)),
    [capturedPhotos]
  );

  const addPhoto = useCallback(async (blob: Blob): Promise<StoredPhoto> => {
    const photo: StoredPhoto = {
      blob,
      createdAt: Date.now(),
      id: window.crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    };

    try {
      await writePhoto(photo);
    } catch {
      // Keep the capture available for this session if storage is unavailable.
    }
    setStoredPhotos((currentPhotos) => [photo, ...currentPhotos]);

    return photo;
  }, []);

  const deletePhoto = useCallback(async (id: string): Promise<void> => {
    try {
      await removePhoto(id);
    } catch {
      // Still remove the photo from this session if storage is unavailable.
    }
    setStoredPhotos((currentPhotos) =>
      currentPhotos.filter((photo) => photo.id !== id)
    );
  }, []);

  return { addPhoto, capturedPhotos, deletePhoto };
};

export default useCapturedPhotos;
