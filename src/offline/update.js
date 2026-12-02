// Обновление приложения с кнопки «Обновить».
// Не трогает localStorage и кэш фото (bnb-photos-v1).
const TOAST_KEY = 'bnb-update-toast'; // sessionStorage, только текст тоста после перезагрузки
const waitingListeners = new Set();
let waiting = false;

const emitWaiting = (v) => { waiting = !!v; waitingListeners.forEach((fn) => fn(waiting)); };
export const isWaiting = () => waiting;
export const onWaitingChange = (fn) => { waitingListeners.add(fn); fn(waiting); return () => waitingListeners.delete(fn); };

const peekToast = () => {
  try {
    const t = sessionStorage.getItem(TOAST_KEY);
    if (t) sessionStorage.removeItem(TOAST_KEY);
    return t;
  } catch { return null; }
};
export { peekToast };

const setReloadToast = (text) => { try { sessionStorage.setItem(TOAST_KEY, text); } catch { /* ignore */ } };

async function registration() {
  if (!('serviceWorker' in navigator)) return null;
  try { return await navigator.serviceWorker.getRegistration(); } catch { return null; }
}

export function watchWaiting(reg) {
  if (!reg) return;
  const sync = () => emitWaiting(!!reg.waiting && !!navigator.serviceWorker.controller);
  sync();
  const onFound = () => {
    const sw = reg.installing;
    if (!sw) return;
    sw.addEventListener('statechange', () => {
      if (sw.state === 'installed') {
        if (navigator.serviceWorker.controller) emitWaiting(true);
        else sw.postMessage('SKIP_WAITING'); // первая установка — сразу включаем SW, без перезагрузки
      }
    });
  };
  reg.addEventListener('updatefound', onFound);
  if (reg.installing) onFound();
  if (reg.waiting && !navigator.serviceWorker.controller) reg.waiting.postMessage('SKIP_WAITING');
}

export async function applyWaitingWorker() {
  const reg = await registration();
  if (!reg?.waiting) return false;
  window.__bnbUserReload = true;
  setReloadToast('Сайт обновлён до новой версии');
  reg.waiting.postMessage('SKIP_WAITING');
  return true;
}

export async function refreshApp({ reloadData, reloadPhotos }) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { toast: 'Нет сети — обновится позже', updated: false };
  }
  const reg = await registration();
  try { await Promise.race([reg?.update?.() ?? Promise.resolve(), new Promise((r) => setTimeout(r, 8000))]); } catch { /* нет SW или нет сети */ }
  if (reg?.waiting) {
    await applyWaitingWorker();
    return { toast: null, updated: 'version' }; // тост после перезагрузки
  }
  try {
    if (reloadData) await reloadData();
    if (reloadPhotos) await reloadPhotos();
    window.dispatchEvent(new Event('bnb-refresh'));
    return { toast: 'Обновлено', updated: true };
  } catch {
    return { toast: 'Нет сети — обновится позже', updated: false };
  }
}
