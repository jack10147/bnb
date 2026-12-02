import { useEffect, useRef } from 'react';
import { rawUrl, extOf } from './api.js';
import './viewer.css';

// PhotoSwipe подгружается отдельным чанком; Photos.jsx вызывает loadPhotoSwipe() заранее (на простое), чтобы к первому тапу всё было готово.
let swipePromise;
export const loadPhotoSwipe = () => (swipePromise ||= import('photoswipe').then((m) => m.default));

// Прогрев: на касание превью начинаем грузить и декодировать полный кадр, пока палец ещё не отпущен.
const warmed = new Map();
export function warmPhoto(p) {
  const src = rawUrl(p.path);
  if (warmed.has(src)) return () => {};
  const im = new Image();
  im.decoding = 'async';
  im.src = src;
  im.decode?.().catch(() => {});
  warmed.set(src, im);
  if (warmed.size > 8) warmed.delete(warmed.keys().next().value);
  return () => { if (!im.complete) { im.src = ''; warmed.delete(src); } };
}

const ICON = {
  close: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 15V3M7 10l5 5 5-5M5 21h14"/></svg>',
  open: '<svg viewBox="0 0 24 24"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/></svg>',
};

const dateOf = (p) => p.takenAt || p.uploadedAt || '';
const toItems = (photos) => photos.map((p) => ({
  src: rawUrl(p.path), msrc: rawUrl(p.thumb), width: p.w || 1600, height: p.h || 1200, thumbCropped: true, pid: p.id, alt: '',
}));

async function download(p) {
  try {
    const b = await (await fetch(rawUrl(p.path))).blob();
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (p.name?.replace(/\.\w+$/, '') || p.id) + '.' + extOf(p.path); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch { window.open(rawUrl(p.path), '_blank'); }
}

// Фото-просмотрщик «как в Фото на iPhone»: пейджер за пальцем с зазором, зум от точки щипка/двойного тапа,
// смахивание вниз закрывает, открытие/закрытие — из превью сетки. Состояние (индекс, жесты) живёт внутри PhotoSwipe,
// родитель (сетка на 1300+ превью) при листании не перерисовывается.
export default function Viewer({ photos, index, onClose, onDelete, canDelete }) {
  const live = useRef({ photos, onClose, onDelete, canDelete });
  live.current = { photos, onClose, onDelete, canDelete };
  const pswpRef = useRef(null);
  const curRef = useRef(index);
  const openRef = useRef(null);

  useEffect(() => {
    let dead = false;
    const root = document.documentElement;
    const open = async (startIndex, instant) => {
      const PhotoSwipe = await loadPhotoSwipe();
      if (dead) return;
      const list = live.current.photos;
      const items = toItems(list);
      const first = items[Math.min(startIndex, list.length - 1)];
      // если полный кадр уже прогрет касанием и загружен — он же и «превью» для анимации открытия (сразу чёткий)
      if (first && warmed.get(first.src)?.complete) first.msrc = first.src;
      const pswp = new PhotoSwipe({
        dataSource: items,
        index: Math.min(startIndex, list.length - 1),
        showHideAnimationType: instant ? 'none' : 'zoom',
        showAnimationDuration: 320,
        hideAnimationDuration: 280,
        easing: 'cubic-bezier(.2,.8,.2,1)',
        bgOpacity: 1,
        spacing: 0.026,             // ~10px между кадрами на телефоне
        padding: { top: 0, bottom: 0, left: 0, right: 0 },
        loop: false,                // у краёв — резиновое сопротивление, а не переход по кругу
        preload: [1, 1],
        zoom: false, close: false, counter: false,
        pinchToClose: true,
        closeOnVerticalDrag: true,
        wheelToZoom: true,
        allowPanToNext: true,
        initialZoomLevel: 'fit',
        secondaryZoomLevel: (z) => z.fit * 2.5,
        maxZoomLevel: (z) => Math.max(z.fit * 6, 1),
        tapAction: 'toggle-controls',
        doubleTapAction: 'zoom',
        imageClickAction: 'zoom-or-close',
        returnFocus: false,
        arrowPrevTitle: 'Назад', arrowNextTitle: 'Вперёд',
      });
      pswpRef.current = pswp;
      root.classList.add('bnb-pswp-open');

      // Превью-источник для анимации открытия/закрытия: плитка сетки с этим фото (при закрытии докручиваем её в экран).
      pswp.addFilter('thumbEl', (el, data) => {
        const t = document.querySelector(`[data-pid="${CSS.escape(String(data.pid))}"] img`);
        if (!t) return el;
        const r = t.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) { t.scrollIntoView({ block: 'center' }); }
        return t;
      });

      pswp.on('uiRegister', () => {
        const ui = pswp.ui;
        const btn = (name, order, html, extra) => ui.registerElement({ name, order, isButton: true, tagName: extra?.tag || 'button', html, className: `bnb-btn ${extra?.cls || ''}`, appendTo: 'bar', ...extra?.props });
        btn('bnb-close', 0, ICON.close, { props: { ariaLabel: 'Закрыть', onClick: () => pswp.close() } });
        ui.registerElement({ name: 'bnb-counter', order: 1, appendTo: 'bar', className: 'bnb-counter', onInit: (el) => {
          const upd = () => { el.textContent = `${pswp.currIndex + 1} / ${pswp.getNumItems()}`; };
          pswp.on('change', upd); upd();
        } });
        btn('bnb-download', 2, ICON.download, { props: { ariaLabel: 'Скачать', onClick: () => { const p = live.current.photos[pswp.currIndex]; if (p) download(p); } } });
        btn('bnb-open', 3, ICON.open, { tag: 'a', props: { ariaLabel: 'Открыть оригинал', onInit: (el) => {
          el.target = '_blank'; el.rel = 'noreferrer';
          const upd = () => { const p = live.current.photos[pswp.currIndex]; if (p) el.href = rawUrl(p.path); };
          pswp.on('change', upd); upd();
        } } });
        if (live.current.canDelete) btn('bnb-delete', 4, ICON.trash, { cls: 'bnb-btn--danger', props: { ariaLabel: 'Удалить', onClick: () => { const p = live.current.photos[pswp.currIndex]; if (p) live.current.onDelete(p); } } });
        ui.registerElement({ name: 'bnb-caption', order: 9, appendTo: 'root', className: 'bnb-caption', onInit: (el) => {
          const upd = () => {
            const p = live.current.photos[pswp.currIndex]; if (!p) return;
            const d = new Date(dateOf(p));
            el.textContent = isNaN(d) ? '' : d.toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });
          };
          pswp.on('change', upd); upd();
        } });
      });

      // Смахивание вниз: картинка уменьшается вслед за пальцем (как в iOS), фон гаснет (это делает PhotoSwipe).
      let shrunk = 1;
      const applyShrink = () => {
        const s = pswp.currSlide; if (!s || !s.container || pswp.bgOpacity >= 0.995 || s.currZoomLevel > s.zoomLevels.fit * 1.01) { shrunk = 1; return; }
        const k = 1 - 0.38 * (1 - Math.max(pswp.bgOpacity, 0.2)) / 0.8;
        const z = s.currZoomLevel / (s.currentResolution || s.zoomLevels.initial);
        const w = s.width * s.currZoomLevel, h = s.height * s.currZoomLevel;
        s.container.style.transform = `translate3d(${s.pan.x + (w * (1 - k)) / 2}px, ${s.pan.y + (h * (1 - k)) / 2}px, 0) scale(${z * k})`;
        shrunk = k;
      };
      const syncDrag = () => pswp.element?.classList.toggle('bnb-dragging', pswp.bgOpacity < 0.96);
      pswp.on('zoomPanUpdate', syncDrag);
      pswp.on('zoomPanUpdate', applyShrink);
      pswp.on('close', () => { // закрытие стартует с текущего уменьшенного вида, без скачка
        const s = pswp.currSlide; if (!s || shrunk >= 0.999) return;
        const w = s.width * s.currZoomLevel, h = s.height * s.currZoomLevel;
        s.pan.x += (w * (1 - shrunk)) / 2; s.pan.y += (h * (1 - shrunk)) / 2; s.currZoomLevel *= shrunk; shrunk = 1;
      });

      pswp.on('change', () => { curRef.current = pswp.currIndex; });
      pswp.on('destroy', () => {
        if (pswpRef.current === pswp) pswpRef.current = null;
        if (!pswpRef.current) root.classList.remove('bnb-pswp-open');
        if (!dead && !pswp.__reopen) live.current.onClose();
      });
      pswp.init();
    };
    openRef.current = open;
    curRef.current = index;
    open(index, false);
    return () => {
      dead = true;
      root.classList.remove('bnb-pswp-open');
      const p = pswpRef.current; pswpRef.current = null;
      if (p) { p.__reopen = true; try { p.destroy(); } catch { /* ignore */ } }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Список изменился (удалили фото / обновился манифест): пересоздаём просмотрщик на том же кадре без анимации.
  // (PhotoSwipe не умеет безопасно убирать слайд из середины: в соседних контейнерах остаётся старое содержимое.)
  const idsRef = useRef(photos.map((p) => p.id).join('|'));
  useEffect(() => {
    const ids = photos.map((p) => p.id).join('|');
    if (ids === idsRef.current) return;
    const prevIds = idsRef.current.split('|');
    idsRef.current = ids;
    const pswp = pswpRef.current; if (!pswp || !photos.length) return;
    const curId = prevIds[pswp.currIndex];
    const at = photos.findIndex((p) => p.id === curId);
    const next = Math.min(at >= 0 ? at : pswp.currIndex, photos.length - 1);
    pswp.__reopen = true;
    try { pswp.destroy(); } catch { /* ignore */ }
    pswpRef.current = null;
    openRef.current?.(next, true);
  }, [photos]);

  return null;
}
