/* ==========================================================================
   Emotion in Context — прогрессивное улучшение интерфейса
   Motion используется для: появления блоков при прокрутке (inView + stagger),
   счётчиков (animate), прогресса чтения (scroll). Всё остальное — нативный
   CSS/JS. Без reduce-motion и без JS контент полностью доступен.
   ========================================================================== */
import { animate, inView, scroll, stagger } from 'motion';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const EASE = [0.22, 1, 0.36, 1] as const;

try {
  /* ------------------------- Шапка при прокрутке --------------------------- */
  const header = document.querySelector<HTMLElement>('.site-header');
  if (header) {
    let ticking = false;
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 6);
      ticking = false;
    };
    syncHeader();
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(syncHeader);
      },
      { passive: true },
    );
  }

  /* --------------------------- Прогресс чтения ----------------------------- */
  const progressBar = document.querySelector<HTMLElement>('.scroll-progress__bar');
  if (progressBar) {
    scroll((progress) => {
      if (!Number.isFinite(progress)) return;
      const clamped = Math.min(1, Math.max(0, progress));
      progressBar.style.transform = `scaleX(${clamped})`;
    });
  }

  /* ------------------- View Transitions: переходы по ссылкам ---------------- */
  const plainLeftClick = (event: MouseEvent) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

  const clearVtNames = () => {
    document.querySelectorAll<HTMLElement>('[data-vt-title]').forEach((el) => {
      el.style.removeProperty('view-transition-name');
      delete el.dataset.vtTitle;
    });
  };

  document.addEventListener('click', (event) => {
    if (!plainLeftClick(event)) return;
    const target = event.target as Element | null;
    const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!anchor || anchor.hasAttribute('download')) return;
    if (anchor.target && anchor.target !== '_self') return;

    let url: URL;
    try {
      url = new URL(anchor.getAttribute('href') || '', window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    // Якорные ссылки внутри той же страницы не запускают View Transition.
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;

    try {
      sessionStorage.setItem('eic-nav', String(Date.now()));
    } catch {
      /* приватный режим — просто пропускаем */
    }

    // Заголовок карточки «перелетает» в заголовок страницы примера.
    const card = anchor.closest<HTMLElement>('.card-tile');
    if (card) {
      const title = card.querySelector<HTMLElement>('.card-tile__title');
      if (title) {
        clearVtNames();
        const currentDetail = document.querySelector<HTMLElement>('.detail-title');
        if (currentDetail) {
          currentDetail.style.viewTransitionName = 'none';
          currentDetail.dataset.vtTitle = 'none';
        }
        title.style.viewTransitionName = 'card-title';
        title.dataset.vtTitle = 'card-title';
      }
    }
  });

  // Возврат из bfcache: снимаем временные имена и класс прибытия.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    clearVtNames();
    root.classList.remove('vt-arrival', 'theme-vt');
  });

  /* ------------------ Подсветка карточек за курсором (Spotlight) ----------- */
  const glowSelector =
    '.card-tile, .type-card, .download-card, .role-card, .info-card, .data-panel, .method-step, .person, .aside-card, .curator-card, .quiz-card';
  const glowEls = Array.from(document.querySelectorAll<HTMLElement>(glowSelector));
  for (const el of glowEls) el.classList.add('has-glow');

  const clearGlow = () => {
    document.querySelectorAll<HTMLElement>('.has-glow.is-lit').forEach((el) => el.classList.remove('is-lit'));
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || glowEls.length === 0) return;
      const target = event.target as Element | null;
      const el = target?.closest?.<HTMLElement>('.has-glow');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
      el.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
      if (!el.classList.contains('is-lit')) el.classList.add('is-lit');
    },
    { passive: true },
  );

  document.addEventListener('pointerout', (event) => {
    const target = event.target as Element | null;
    const el = target?.closest?.<HTMLElement>('.has-glow');
    if (!el) return;
    const next = event.relatedTarget as Node | null;
    if (!next || !el.contains(next)) el.classList.remove('is-lit');
  });
  window.addEventListener('wheel', clearGlow, { passive: true });

  /* -------------------- Лёгкий наклон specimen за курсором ------------------ */
  const stage = document.querySelector<HTMLElement>('.hero__stage');
  if (stage && !reduceMotion.matches) {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let targetX = 0;
    let targetY = 0;

    const applyTilt = () => {
      frame = 0;
      stage.style.setProperty('--rx', `${targetX.toFixed(2)}deg`);
      stage.style.setProperty('--ry', `${targetY.toFixed(2)}deg`);
    };

    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      // Карточка слегка доворачивается к курсору; амплитуда намеренно мала.
      targetX = py * 5;
      targetY = -px * 6.5;
      stage.style.setProperty('--gx', `${Math.round((px + 0.5) * 100)}%`);
      stage.style.setProperty('--gy', `${Math.round((py + 0.5) * 100)}%`);
      stage.classList.add('is-tilting');
      if (!frame) frame = requestAnimationFrame(applyTilt);
    });

    stage.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      stage.classList.remove('is-tilting');
      stage.style.setProperty('--rx', '0deg');
      stage.style.setProperty('--ry', '0deg');
    });
  }

  /* ------------------- Появление блоков и счётчики (Motion) ---------------- */
  // После анимации убираем инлайновые opacity/transform, чтобы они не мешали
  // CSS-переходам (hover-подъём карточек, наклон и т. п.).
  const resetRevealStyles = (el: HTMLElement) => {
    el.style.removeProperty('opacity');
    el.style.removeProperty('transform');
  };
  // Финальные значения Motion фиксирует в inline-стилях в том же кадре, что и
  // onComplete, поэтому подчищаем ещё раз следующим кадром.
  const releaseReveal = (el: HTMLElement) => {
    resetRevealStyles(el);
    requestAnimationFrame(() => resetRevealStyles(el));
  };

  if (!reduceMotion.matches) {
    const revealSingles = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    for (const el of revealSingles) {
      el.classList.add('is-pending');
      const stop = inView(
        el,
        () => {
          el.classList.remove('is-pending');
          el.classList.add('is-inview');
          animate(
            el,
            { opacity: [0, 1], y: [20, 0] },
            { duration: 0.7, ease: EASE, onComplete: () => releaseReveal(el) },
          );
          stop();
        },
        { amount: 0.12 },
      );
    }

    const revealGroups = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal-group]'));
    for (const group of revealGroups) {
      const items = Array.from(group.querySelectorAll<HTMLElement>(':scope > [data-reveal-item]'));
      if (items.length === 0) continue;
      group.classList.add('is-pending');
      const stop = inView(
        group,
        () => {
          group.classList.remove('is-pending');
          group.classList.add('is-inview');
          animate(
            items,
            { opacity: [0, 1], y: [22, 0] },
            {
              duration: 0.66,
              delay: stagger(0.07),
              ease: EASE,
              onComplete: () => items.forEach(releaseReveal),
            },
          );
          stop();
        },
        { amount: 0.08 },
      );
    }

    // Счётчики в полосе статистики: 0 → 12, 0 → 4 и т. д.
    const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-count-to]'));
    for (const el of counters) {
      const to = Number(el.dataset.countTo);
      if (!Number.isFinite(to)) continue;
      const stop = inView(
        el,
        () => {
          animate(0, to, {
            duration: 1.45,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (value) => {
              el.textContent = String(Math.round(Number(value)));
            },
            onComplete: () => {
              el.textContent = String(to);
            },
          });
          stop();
        },
        { amount: 0.6 },
      );
    }
  }

  // Столбики диаграмм растут при появлении в зоне видимости (CSS-переход).
  for (const list of Array.from(document.querySelectorAll<HTMLElement>('.bar-list'))) {
    if (reduceMotion.matches) {
      list.classList.add('is-inview');
      continue;
    }
    const stop = inView(
      list,
      () => {
        list.classList.add('is-inview');
        stop();
      },
      { amount: 0.25 },
    );
  }

  /* ----------------- Оглавление методики: активный раздел ------------------- */
  const tocLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.content-grid .aside-links a[href^="#"]'),
  );
  const tocTargets = tocLinks
    .map((link) => {
      const id = decodeURIComponent((link.getAttribute('href') || '').slice(1));
      const el = id ? document.getElementById(id) : null;
      return el ? { link, id, el } : null;
    })
    .filter((item): item is { link: HTMLAnchorElement; id: string; el: HTMLElement } => item !== null);

  if (tocTargets.length > 0) {
    let activeId = '';
    let ticking = false;

    const setActiveToc = () => {
      ticking = false;
      const headerH = header?.getBoundingClientRect().height ?? 72;
      const threshold = headerH + 128;
      let current = tocTargets[0].id;
      for (const item of tocTargets) {
        if (item.el.getBoundingClientRect().top <= threshold) current = item.id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = tocTargets[tocTargets.length - 1].id;
      if (current === activeId) return;
      activeId = current;
      for (const item of tocTargets) {
        const on = item.id === current;
        item.link.classList.toggle('is-active', on);
        if (on) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      }
    };

    const requestTocSync = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(setActiveToc);
    };

    setActiveToc();
    window.addEventListener('scroll', requestTocSync, { passive: true });
    window.addEventListener('resize', requestTocSync);
    window.addEventListener('load', requestTocSync);
  }
} catch (error) {
  // Если улучшение упало, контент не должен остаться скрытым.
  document.querySelectorAll('.is-pending').forEach((el) => el.classList.remove('is-pending'));
  console.warn('[eic] enhance:', error);
}
