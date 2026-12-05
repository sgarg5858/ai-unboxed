// Node 25+ ships its own experimental `localStorage` global, which is undefined unless Node is
// started with --localstorage-file. It hides jsdom's, so specs that use storage fail. When that
// happens, give the tests a plain in-memory Storage instead. (CI runs Node 22, where jsdom's works.)
if (!globalThis.localStorage) {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (i) => [...store.keys()][i] ?? null,
    removeItem: (key) => void store.delete(key),
    setItem: (key, value) => void store.set(key, String(value)),
  };
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
}
