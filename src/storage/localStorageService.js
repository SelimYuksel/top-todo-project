const STORAGE_KEY = "todo-app";

function storageAvailable() {
  try {
    const testKey = "__storage_test__";
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

// Saves/loads app data. Never throws: missing, corrupt or unavailable
// storage simply yields null on load and a no-op on save.
const localStorageService = {
  save(app) {
    if (!storageAvailable()) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(app));
    } catch (err) {
      console.warn("Could not save todos:", err);
    }
  },

  load() {
    if (!storageAvailable()) return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && Array.isArray(data.projects) ? data : null;
    } catch (err) {
      console.warn("Saved todos were unreadable, starting fresh:", err);
      return null;
    }
  },
};

export default localStorageService;
