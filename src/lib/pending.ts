/** Marca usada nos campos que ainda precisam de dado real. */
export const PENDING_MARK = 'PREENCHER';

/** true quando o valor ainda é um campo "PREENCHER". */
export function isPending(value: unknown): boolean {
  return typeof value === 'string' && value.toUpperCase().includes(PENDING_MARK);
}

/** true quando há um dado real: nem vazio/null, nem "PREENCHER". Use para números que só entram depois de medidos. */
export function hasValue(value: unknown): boolean {
  return !isHidden(value) && !isPending(value);
}

/** true quando o item deve sumir da página (null, undefined ou texto vazio). */
export function isHidden(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
}
