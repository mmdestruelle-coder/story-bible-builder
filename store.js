/* ============================================================
   Story Bible Builder — image store
   ------------------------------------------------------------
   Pictures live in IndexedDB, not localStorage. localStorage is
   capped at about 5 MB per site and holds text; IndexedDB holds
   files (Blobs) and is allowed a large share of the disk.

   The bible only keeps a key per picture ("img": "k1a2b3"). This
   module turns keys into Blobs and back. Everything here is async:
   IndexedDB answers later, so each function returns a Promise and
   the app awaits it.

   ImageStore.put(key, blob)   store or replace a picture
   ImageStore.get(key)         -> Blob or null
   ImageStore.del(key)         remove one
   ImageStore.keys()           -> [key, ...]
   ImageStore.usage()          -> { used, quota } in bytes, if the browser says
   ImageStore.persist()        ask the browser not to evict our data
   ============================================================ */
const ImageStore = (() => {
  const DB = "story-bible-builder", STORE = "images";
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  }
  /* run one request inside a transaction and resolve with its result */
  function tx(mode, fn) {
    return open().then(db => new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode), req = fn(t.objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  }

  return {
    put: (key, blob) => tx("readwrite", s => s.put(blob, key)),
    get: (key) => tx("readonly", s => s.get(key)).then(v => v || null),
    del: (key) => tx("readwrite", s => s.delete(key)),
    keys: () => tx("readonly", s => s.getAllKeys()),
    usage: () => (navigator.storage && navigator.storage.estimate) ? navigator.storage.estimate().then(e => ({ used: e.usage || 0, quota: e.quota || 0 })) : Promise.resolve(null),
    persist: () => (navigator.storage && navigator.storage.persist) ? navigator.storage.persist().catch(() => false) : Promise.resolve(false)
  };
})();
