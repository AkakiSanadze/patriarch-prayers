/**
 * Storage service — wraps localStorage with JSON serialization
 */
const Storage = {
  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(`pp_${key}`);
      return val !== null ? JSON.parse(val) : fallback;
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(`pp_${key}`, JSON.stringify(value));
    } catch {
      /* storage full or unavailable */
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(`pp_${key}`);
    } catch {
      /* noop */
    }
  }
};

export default Storage;