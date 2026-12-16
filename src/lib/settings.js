export const SETTINGS_KEY = "pondflex.settings.v1";

export function emptySettings() {
  return { nightMode: false };
}

export function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return emptySettings();
    const parsed = JSON.parse(raw);

    return {
      ...emptySettings(),
      nightMode: parsed?.nightMode === true,
    };
  } catch {
    return emptySettings();
  }
}

export function saveSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Preferences still work for this session if storage is unavailable.
  }
}
