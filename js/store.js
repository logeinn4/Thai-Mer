const KEY = 'thai-mer';

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {}; // Private mode or damaged data: start from the defaults.
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage is full or blocked. The site still works, it just won't remember.
  }
}
