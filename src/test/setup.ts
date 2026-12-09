import '@testing-library/jest-dom'

// Node 25+ ships its own global `localStorage`, which is undefined unless Node is started
// with --localstorage-file and hides jsdom's implementation. Provide an in-memory Storage
// so tests behave like a browser.
function createMemoryStorage(): Storage {
  let store = new Map<string, string>()
  return {
    get length() {
      return store.size
    },
    clear: () => {
      store = new Map()
    },
    getItem: (key) => store.get(key) ?? null,
    key: (index) => Array.from(store.keys())[index] ?? null,
    removeItem: (key) => {
      store.delete(key)
    },
    setItem: (key, value) => {
      store.set(key, String(value))
    },
  }
}

for (const name of ['localStorage', 'sessionStorage'] as const) {
  let works = false
  try {
    works = typeof window[name]?.setItem === 'function'
  } catch {
    works = false
  }
  if (!works) {
    Object.defineProperty(window, name, { value: createMemoryStorage(), configurable: true })
    Object.defineProperty(globalThis, name, { value: window[name], configurable: true })
  }
}
