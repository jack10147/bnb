// Регистрация service worker. Новая версия включается сама и перезагружает страницу один раз
// (localStorage не трогаем: расходы и привычки остаются). Не перезагружаем, пока идёт загрузка/скачивание или пользователь печатает.
export function registerSW() {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
  let hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  const reloadWhenIdle = () => {
    const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    const tick = () => { if (window.__bnbBusy > 0 || typing()) setTimeout(tick, 1500); else window.location.reload(); };
    tick();
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; } // самая первая установка: перезагрузка не нужна
    if (reloading) return;
    reloading = true; reloadWhenIdle();
  });
  const go = async () => {
    try {
      const reg = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL, updateViaCache: 'none' });
      const check = () => reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 30 * 60 * 1000);
    } catch { /* без SW сайт работает как раньше */ }
  };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
}
