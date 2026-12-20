/**
 * IndexedDB üzərində sadə açar-dəyər anbarı — şəkillər və əlavələr (CV, nümunə fayllar) üçün.
 * Fayllar yalnız bu brauzerdə saxlanılır, heç bir serverə göndərilmir.
 */
const DB_NAME = 'compass-assets'
const STORE = 'files'
const memory = new Map<string, Blob>()

let dbPromise: Promise<IDBDatabase | null> | null = null

function open(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return dbPromise
}

export async function putBlob(key: string, blob: Blob): Promise<void> {
  const db = await open()
  if (!db) {
    memory.set(key, blob)
    return
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).put(blob, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => {
        memory.set(key, blob)
        resolve()
      }
    } catch {
      memory.set(key, blob)
      resolve()
    }
  })
}

export async function getBlob(key: string): Promise<Blob | undefined> {
  if (memory.has(key)) return memory.get(key)
  const db = await open()
  if (!db) return undefined
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readonly')
      const req = tx.objectStore(STORE).get(key)
      req.onsuccess = () => resolve(req.result as Blob | undefined)
      req.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}

export async function deleteBlob(key: string): Promise<void> {
  memory.delete(key)
  const db = await open()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).delete(key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function clearBlobs(): Promise<void> {
  memory.clear()
  const db = await open()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

const urlCache = new Map<string, string>()

/** 'idb:<key>' istinadını brauzer URL-inə çevirir */
export async function resolveRef(ref: string): Promise<string | undefined> {
  if (!ref.startsWith('idb:')) return ref
  const key = ref.slice(4)
  if (urlCache.has(key)) return urlCache.get(key)
  const blob = await getBlob(key)
  if (!blob) return undefined
  const url = URL.createObjectURL(blob)
  urlCache.set(key, url)
  return url
}

/** Şəkli kiçildib (max 1400px) IndexedDB-də saxlayır və 'idb:' istinadı qaytarır */
export async function storeImageFile(file: File, maxSize = 1400): Promise<string> {
  const key = `img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
  let blob: Blob = file
  try {
    if (file.type.startsWith('image/') && file.type !== 'image/svg+xml' && file.type !== 'image/gif') {
      const bitmap = await createImageBitmap(file)
      const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
      if (scale < 1 || file.size > 600_000) {
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(bitmap.width * scale)
        canvas.height = Math.round(bitmap.height * scale)
        canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        blob = await new Promise<Blob>((res) =>
          canvas.toBlob((b) => res(b ?? file), 'image/jpeg', 0.86),
        )
      }
    }
  } catch {
    blob = file
  }
  await putBlob(key, blob)
  return `idb:${key}`
}

export async function storeFile(file: File): Promise<string> {
  const key = `file_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
  await putBlob(key, file)
  return `idb:${key}`
}
