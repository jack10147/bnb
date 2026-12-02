// Регистрация service worker. Новую версию не включаем сами: показываем баннер и ждём кнопку «Обновить».
// localStorage и кэш фото не трогаем. Первая установка активируется без перезагрузки.
import { watchWaiting } from './update.js';

export function registerSW() {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
  let hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; }
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
  const go = async () => {
    try {
      const reg = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL, updateViaCache: 'none' });
      watchWaiting(reg);
      const check = () => { reg.update().then(() => watchWaiting(reg)).catch(() => {}); };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 30 * 60 * 1000);
    } catch { /* без SW сайт работает как раньше */ }
  };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
}
