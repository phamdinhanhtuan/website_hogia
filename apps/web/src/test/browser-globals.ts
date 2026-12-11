/**
 * Jest chạy trong Node: giả lập tối thiểu `window.localStorage` để kiểm thử "server" demo (mocks/demo-db.ts).
 * Chỉ dùng cho test — không nạp vào bundle ứng dụng.
 */
class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  clear() {
    this.data.clear();
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    this.data.set(key, String(value));
  }
}

Object.assign(globalThis, {
  window: {
    localStorage: new MemoryStorage(),
    sessionStorage: new MemoryStorage(),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    innerWidth: 1024,
    innerHeight: 768,
  },
});
