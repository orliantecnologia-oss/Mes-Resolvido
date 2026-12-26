/**
 * Script da página de vendas (único JS próprio da página).
 * 1. Checkout: todos os botões [data-checkout] usam a mesma função (UTMs/fbclid + evento CliqueCheckout).
 * 2. Abas da "Semana 1 aberta".
 * 3. Barra de compra fixa.
 * 4. Animações de entrada ao rolar.
 * 5. Vídeo do topo (VSL): capa primeiro, vídeo só no toque.
 */
import { buildCheckoutUrl, getAttributionParams } from '../lib/checkout';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    __pixelContent?: Record<string, unknown>;
    __uiReady?: boolean;
  }
}

window.__uiReady = true;

/* ------------------------------------------------------------------ */
/* 1. Checkout                                                          */
/* ------------------------------------------------------------------ */
const ctaSelector = 'a[data-checkout]';

/** A URL base vem do href original do botão (src/config/offer.ts → checkoutUrl). */
function baseHref(a: HTMLAnchorElement): string {
  if (!a.dataset.base) a.dataset.base = a.getAttribute('href') || '';
  return a.dataset.base;
}

/** Mesma função para todos os CTAs: soma os parâmetros da visita ao link do checkout. */
function applyCheckoutParams(): void {
  const params = getAttributionParams();
  document.querySelectorAll<HTMLAnchorElement>(ctaSelector).forEach((a) => {
    a.href = buildCheckoutUrl(baseHref(a), params);
  });
}

/**
 * Evento personalizado do clique no botão de compra. O InitiateCheckout oficial é
 * disparado só pela Cakto, ao abrir o checkout: assim cada clique não conta duas vezes.
 * Purchase nunca sai desta página.
 */
function trackCheckoutClick(): void {
  try {
    window.fbq?.('trackCustom', 'CliqueCheckout', { ...(window.__pixelContent || {}), num_items: 1 });
  } catch {
    /* o pixel nunca pode travar a compra */
  }
}

applyCheckoutParams();

document.addEventListener('click', (event) => {
  const target = event.target as Element | null;
  const a = target?.closest?.(ctaSelector) as HTMLAnchorElement | null;
  if (!a) return;
  // Garante os parâmetros mais recentes e dispara o evento antes de sair.
  // Sem preventDefault: a navegação segue normalmente, sem espera.
  a.href = buildCheckoutUrl(baseHref(a), getAttributionParams());
  trackCheckoutClick();
});

// Clique com o botão do meio (abre em nova aba) também é início de checkout.
document.addEventListener('auxclick', (event) => {
  if (event.button !== 1) return;
  const target = event.target as Element | null;
  if (target?.closest?.(ctaSelector)) trackCheckoutClick();
});

/* ------------------------------------------------------------------ */
/* 2. Abas (padrão WAI-ARIA: setas, Home e End)                         */
/* ------------------------------------------------------------------ */
document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((root) => {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls') || ''));

  function select(index: number, focus = false): void {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = panels[i];
      if (panel) {
        panel.toggleAttribute('data-active', active);
        panel.hidden = !active;
        panel.tabIndex = 0;
      }
    });
    if (focus) tabs[index]?.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const last = tabs.length - 1;
      let next = -1;
      if (event.key === 'ArrowRight') next = i === last ? 0 : i + 1;
      else if (event.key === 'ArrowLeft') next = i === 0 ? last : i - 1;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = last;
      if (next >= 0) {
        event.preventDefault();
        select(next, true);
      }
    });
  });

  select(0);
});

/* ------------------------------------------------------------------ */
/* 3. Barra de compra fixa                                              */
/* ------------------------------------------------------------------ */
const sticky = document.querySelector<HTMLElement>('[data-sticky]');
const heroCta = document.getElementById('hero-cta');

if (sticky && heroCta && 'IntersectionObserver' in window) {
  let pastHero = false;
  const zonesInView = new Set<Element>();

  const update = () => {
    const show = pastHero && zonesInView.size === 0;
    sticky.classList.toggle('is-on', show);
    sticky.toggleAttribute('inert', !show);
  };

  new IntersectionObserver(([entry]) => {
    pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    update();
  }).observe(heroCta);

  const zoneObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) zonesInView.add(entry.target);
      else zonesInView.delete(entry.target);
    });
    update();
  });
  document.querySelectorAll('[data-sticky-hide]').forEach((zone) => zoneObserver.observe(zone));
}

/* ------------------------------------------------------------------ */
/* 4. Entrada ao rolar                                                  */
/* ------------------------------------------------------------------ */
const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0 },
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}

/* ------------------------------------------------------------------ */
/* 5. Vídeo do topo (VSL)                                               */
/* ------------------------------------------------------------------ */
/*
 * Nunca toca sozinho. Ordem de carga: capa → (perto da tela) só os metadados do MP4
 * → (toque em "Assistir") o vídeo com som. Se o navegador recusar o play(), a capa e o
 * botão voltam. Ao sair totalmente da tela, o vídeo pausa; a pessoa retoma quando quiser.
 */
document.querySelectorAll<HTMLElement>('[data-vsl]').forEach((frame) => {
  const video = frame.querySelector('video');
  const play = frame.querySelector<HTMLButtonElement>('[data-vsl-play]');
  const label = frame.querySelector<HTMLElement>('[data-vsl-label]');
  const errorBox = frame.querySelector<HTMLElement>('[data-vsl-error]');
  const poster = frame.querySelector<HTMLImageElement>('.vsl-poster');
  if (!video || !play) return;

  const attach = (preload: 'metadata' | 'auto') => {
    if (!video.getAttribute('src')) {
      // Mesma capa que a <img> já baixou: vem do cache, sem segundo download.
      if (poster?.currentSrc) video.poster = poster.currentSrc;
      video.preload = preload;
      video.src = video.dataset.src || '';
    } else if (preload === 'auto') {
      video.preload = 'auto';
    }
  };

  const showCover = (text: string) => {
    frame.classList.remove('is-started', 'is-loading');
    video.removeAttribute('controls');
    if (label) label.textContent = text;
  };

  // Só os metadados (alguns KB) quando o bloco chega perto da tela.
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          attach('metadata');
          near.disconnect();
        }
      },
      { rootMargin: '200px 0px' },
    );
    near.observe(frame);

    // Pausa ao sair de vez da tela (não retoma sozinho).
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !video.paused) video.pause();
    }).observe(frame);
  }

  play.addEventListener('click', () => {
    if (errorBox) errorBox.hidden = true;
    attach('auto');
    frame.classList.add('is-loading');
    video.muted = false;
    const started = video.play();
    // Esconde a capa já no toque; os controles nativos aparecem no lugar.
    frame.classList.add('is-started');
    video.setAttribute('controls', '');
    if (started) {
      started
        .then(() => video.focus({ preventScroll: true }))
        .catch((err: DOMException) => {
          if (err?.name === 'AbortError') return;
          showCover('Toque para assistir');
          play.focus({ preventScroll: true });
        });
    }
  });

  video.addEventListener('playing', () => frame.classList.remove('is-loading'));
  video.addEventListener('error', () => {
    showCover('Tentar de novo');
    video.removeAttribute('src');
    video.load();
    if (errorBox) errorBox.hidden = false;
  });
});
