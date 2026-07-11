// Session id — stable per-browser UUID stored in localStorage.
const KEY = "olan.session.id";

function genId() {
  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `sid-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

export function getSessionId() {
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = genId();
    window.localStorage.setItem(KEY, id);
  }
  return id;
}

export function resetSessionId() {
  const id = genId();
  window.localStorage.setItem(KEY, id);
  return id;
}
