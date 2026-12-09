const PREFIX = "todo-app:pref:";

// Small UI preferences (e.g. sort mode), stored apart from todo data.
// Never throws if localStorage is unavailable.
const preferences = {
  get(key, fallback) {
    try {
      return window.localStorage.getItem(PREFIX + key) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(PREFIX + key, value);
    } catch {
      /* ignore */
    }
  },
};

export default preferences;
