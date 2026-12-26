/** Troca espaços por espaço inquebrável: "R$ 29,90" nunca quebra no meio da linha. */
/** 42.8 → "R$ 42,80" */
export const brl = (value: number): string =>
  'R$\u00A0' + value.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const nbsp = (text: string): string => text.replace(/ /g, '\u00A0');

/**
 * Prende palavras curtas à palavra seguinte ("à vista", "e cartão"), para a linha
 * não terminar numa preposição nem deixar uma palavra sozinha embaixo.
 */
export const keepShort = (text: string): string => text.replace(/(^|\s)(\S{1,2})\s/g, '$1$2\u00A0');

/** Separa "R$ 29,90" em moeda e valor para o destaque de preço. */
export function splitPrice(label: string): { currency: string; value: string } {
  const match = label.match(/^\s*(\D+?)\s*([\d.,]+)\s*$/);
  if (!match) return { currency: '', value: label };
  return { currency: match[1].trim(), value: match[2] };
}

/** Preço por refeição planejada, em reais, com vírgula (ex.: 29.9 / 48 → "0,62"). */
export function perUnit(total: number, units: number): string {
  return (Math.floor((total / units) * 100) / 100).toFixed(2).replace('.', ',');
}
