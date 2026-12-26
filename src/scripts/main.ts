/**
 * Script da página de vendas (único JS próprio da página).
 * 1. Checkout: todos os botões [data-checkout] usam a mesma função (UTMs/fbclid + InitiateCheckout).
 * 2. Abas da "Semana 1 aberta".
 * 3. Barra de compra fixa.
 * 4. Animações de entrada ao rolar.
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

function trackInitiateCheckout(): void {
  try {
    window.fbq?.('track', 'InitiateCheckout', { ...(window.__pixelContent || {}), num_items: 1 });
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
  trackInitiateCheckout();
});

// Clique com o botão do meio (abre em nova aba) também é início de checkout.
document.addEventListener('auxclick', (event) => {
  if (event.button !== 1) return;
  const target = event.target as Element | null;
  if (target?.closest?.(ctaSelector)) trackInitiateCheckout();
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
