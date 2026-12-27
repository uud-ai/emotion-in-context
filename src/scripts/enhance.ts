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

  /* ------------- Первый экран: карточка «один гнев — четыре способа» ---------- */
  // Вкладки-способы переключают слайды карточки. Автопоказ идёт по CSS-таймеру
  // (полоска deck-timer в активной вкладке): по animationend листаем дальше.
  // Ручной выбор останавливает автопоказ; кнопка-пульт ставит паузу/запускает.
  const deck = document.querySelector<HTMLElement>('[data-deck]');
  if (deck) {
    const tabs = Array.from(deck.querySelectorAll<HTMLButtonElement>('.deck-tab'));
    const slides = Array.from(deck.querySelectorAll<HTMLElement>('.specimen__slide'));
    const specimen = deck.querySelector<HTMLElement>('.specimen');
    const stage = deck.closest<HTMLElement>('.hero__stage');
    const autoBtn = deck.querySelector<HTMLButtonElement>('[data-deck-auto]');
    let current = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
    let userStopped = false;
    let washTimer = 0;

    // В разметке неактивные слайды скрыты атрибутом hidden (запасной вариант без JS).
    // С включённым JS все слайды остаются в общей ячейке сетки и держат высоту
    // карточки по самому длинному из них — при смене способа макет не прыгает.
    // Неактивные слайды скрыты от глаз и вспомогательных технологий через CSS и aria-hidden.
    slides.forEach((slide) => {
      slide.hidden = false;
    });
    void deck.offsetWidth;

    type AutoState = 'playing' | 'paused' | 'stopped' | 'off';
    const setAuto = (state: AutoState) => {
      if (state === 'off') delete deck.dataset.autoplay;
      else deck.dataset.autoplay = state;
      if (!autoBtn) return;
      const playing = state === 'playing';
      autoBtn.dataset.state = playing ? 'playing' : 'paused';
      const label = playing ? 'Остановить автопоказ' : 'Запустить автопоказ';
      autoBtn.setAttribute('aria-label', label);
      autoBtn.title = label;
    };

    const select = (index: number, manual: boolean) => {
      if (tabs.length === 0 || slides.length === 0) return;
      const next = ((index % tabs.length) + tabs.length) % tabs.length;
      const changed = next !== current;
      current = next;
      const tab = tabs[current];
      const type = tab.dataset.type ?? '';
      if (manual) {
        userStopped = true;
        setAuto('stopped');
      }
      tabs.forEach((item, i) => {
        const on = i === current;
        item.setAttribute('aria-selected', on ? 'true' : 'false');
        item.tabIndex = on ? 0 : -1;
      });
      if (specimen) {
        if (type) specimen.dataset.type = type;
        specimen.setAttribute('aria-labelledby', tab.id);
      }
      if (stage && type) stage.dataset.type = type;
      if (type) deck.dataset.type = type;

      slides.forEach((slide, i) => {
        if (i !== current) {
          slide.classList.remove('is-active');
          slide.setAttribute('aria-hidden', 'true');
          return;
        }
        if (specimen) {
          specimen.dataset.emotion = slide.dataset.emotion ?? specimen.dataset.emotion ?? '';
        }
        slide.removeAttribute('aria-hidden');
        // Сначала фиксируем стартовый кадр, затем в следующем кадре запускаем переход.
        void slide.offsetWidth;
        requestAnimationFrame(() => {
          if (slides[current] === slide) slide.classList.add('is-active');
        });
      });

      // «Чернильный» мазок цвета выбранного способа по карточке.
      if (changed && specimen && !reduceMotion.matches) {
        specimen.classList.remove('is-washing');
        void specimen.offsetWidth;
        specimen.classList.add('is-washing');
        window.clearTimeout(washTimer);
        washTimer = window.setTimeout(() => specimen.classList.remove('is-washing'), 900);
      }
    };

    deck.addEventListener('animationend', (event) => {
      const animation = event as AnimationEvent;
      if (animation.animationName !== 'deck-timer') return;
      const target = event.target as HTMLElement | null;
      if (!target?.closest('.deck-tab[aria-selected="true"]')) return;
      if (deck.dataset.autoplay !== 'playing') return;
      select(current + 1, false);
    });

    for (const [index, tab] of tabs.entries()) {
      tab.addEventListener('click', () => select(index, true));
      tab.addEventListener('keydown', (event) => {
        let target: number | null = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = current + 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = current - 1;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = tabs.length - 1;
        if (target === null) return;
        event.preventDefault();
        select(target, true);
        tabs[current]?.focus();
      });
    }

    autoBtn?.addEventListener('click', () => {
      const playing = deck.dataset.autoplay === 'playing';
      userStopped = false;
      setAuto(playing ? 'paused' : 'playing');
    });

    const onMotionChange = () => {
      if (reduceMotion.matches) setAuto('off');
      else setAuto(userStopped ? 'stopped' : 'playing');
    };
    reduceMotion.addEventListener('change', onMotionChange);
    setAuto(reduceMotion.matches ? 'off' : 'playing');
  }

  /* -------------------- Лёгкий наклон карточки за курсором ------------------ */
  const tiltCard = document.querySelector<HTMLElement>('.hero .specimen');
  if (tiltCard && !reduceMotion.matches) {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let targetX = 0;
    let targetY = 0;

    const applyTilt = () => {
      frame = 0;
      tiltCard.style.setProperty('--rx', `${targetX.toFixed(2)}deg`);
      tiltCard.style.setProperty('--ry', `${targetY.toFixed(2)}deg`);
    };

    tiltCard.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches) return;
      const rect = tiltCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      // Карточка едва заметно доворачивается к курсору; амплитуда намеренно мала.
      targetX = py * 3;
      targetY = -px * 3.8;
      tiltCard.style.setProperty('--gx', `${Math.round((px + 0.5) * 100)}%`);
      tiltCard.style.setProperty('--gy', `${Math.round((py + 0.5) * 100)}%`);
      tiltCard.classList.add('is-tilting');
      if (!frame) frame = requestAnimationFrame(applyTilt);
    });

    tiltCard.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      tiltCard.classList.remove('is-tilting');
      tiltCard.style.setProperty('--rx', '0deg');
      tiltCard.style.setProperty('--ry', '0deg');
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
