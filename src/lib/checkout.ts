/**
 * Monta a URL do checkout somando os parâmetros da visita (UTMs, fbclid, src...).
 *
 * Regras:
 * - Todos os parâmetros da URL atual vão junto, não só os UTMs.
 * - Se o checkout já tiver um parâmetro com o mesmo nome, o valor da visita
 *   substitui o do checkout (a origem real da venda prevalece). Nunca fica chave duplicada.
 * - Parâmetros vazios são ignorados.
 * - As fontes são aplicadas em ordem: a última vence.
 */
export function buildCheckoutUrl(baseUrl: string, ...sources: URLSearchParams[]): string {
  let url: URL;
  try {
    url = new URL(baseUrl);
  } catch {
    return baseUrl;
  }
  for (const source of sources) {
    source.forEach((value, key) => {
      if (key && value !== '') url.searchParams.set(key, value);
    });
  }
  return url.toString();
}

export const ATTRIBUTION_KEY = 'mr:params';

/**
 * Parâmetros de atribuição desta sessão: os guardados na primeira página
 * da visita + os da URL atual (os atuais vencem). Guarda o resultado na
 * sessionStorage para não perder a origem se a pessoa navegar pelo site.
 */
export function getAttributionParams(search: string = typeof location !== 'undefined' ? location.search : ''): URLSearchParams {
  const merged = new URLSearchParams();
  try {
    const stored = JSON.parse(sessionStorage.getItem(ATTRIBUTION_KEY) || '{}') as Record<string, string>;
    for (const [key, value] of Object.entries(stored)) {
      if (typeof value === 'string') merged.set(key, value);
    }
  } catch {
    /* sessionStorage indisponível (modo privado antigo): segue só com a URL */
  }
  const current = new URLSearchParams(search);
  let hasCurrent = false;
  current.forEach((value, key) => {
    if (key && value !== '') {
      merged.set(key, value);
      hasCurrent = true;
    }
  });
  if (hasCurrent) {
    try {
      sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(Object.fromEntries(merged)));
    } catch {
      /* ignora */
    }
  }
  return merged;
}
