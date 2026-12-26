#!/usr/bin/env node
/**
 * npm run check:publish
 *
 * Lista o que ainda falta antes de publicar a página:
 *  - campos "PREENCHER" em src/config/offer.ts e src/config/semana1.ts;
 *  - prévia da Semana 1 ainda marcada como exemplo (isExample: true);
 *  - SITE_URL ausente ou com o valor de exemplo.
 *
 * Sai com código 1 se houver pendência (dá para usar em CI). Não altera nada.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const abs = (p) => path.join(root, p);
const MARK = 'PREENCHER';

/** @type {{ group: string, where: string, text: string }[]} */
const problems = [];
/** @type {{ group: string, text: string }[]} */
const warnings = [];

/**
 * Percorre o código e devolve as strings literais (com a linha onde começam),
 * ignorando comentários. Assim, "PREENCHER" citado em comentário não conta.
 */
function stringLiterals(src) {
  const out = [];
  let i = 0;
  let line = 1;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '\n') {
      line++;
      i++;
    } else if (c === '/' && n === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && n === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') line++;
        i++;
      }
      i += 2;
    } else if (c === "'" || c === '"' || c === '`') {
      const quote = c;
      const startLine = line;
      let value = '';
      i++;
      while (i < src.length && src[i] !== quote) {
        if (src[i] === '\\') {
          value += src[i + 1] ?? '';
          i += 2;
          continue;
        }
        if (src[i] === '\n') line++;
        value += src[i];
        i++;
      }
      i++;
      out.push({ value, line: startLine });
    } else {
      i++;
    }
  }
  return out;
}

// 1) Campos PREENCHER --------------------------------------------------------
for (const file of ['src/config/offer.ts', 'src/config/semana1.ts']) {
  const src = readFileSync(abs(file), 'utf8');
  const lines = src.split(/\r?\n/);
  const seen = new Set();
  for (const lit of stringLiterals(src)) {
    if (!lit.value.toUpperCase().includes(MARK) || seen.has(lit.line)) continue;
    seen.add(lit.line);
    const code = lines[lit.line - 1].trim();
    problems.push({ group: 'Campos para preencher', where: `${file}:${lit.line}`, text: code });
  }
}

// 2) Semana 1 ainda é exemplo -----------------------------------------------
{
  const file = 'src/config/semana1.ts';
  const lines = readFileSync(abs(file), 'utf8').split(/\r?\n/);
  lines.forEach((l, idx) => {
    if (/^\s*isExample:\s*true\b/.test(l)) {
      problems.push({
        group: 'Prévia da Semana 1',
        where: `${file}:${idx + 1}`,
        text: 'isExample: true. Troque pelo conteúdo real da Semana 1 e mude para false.',
      });
    }
  });
}

// 3) SITE_URL -------------------------------------------------------------------
{
  let siteUrl = process.env.SITE_URL ?? '';
  for (const f of ['.env.local', '.env']) {
    if (siteUrl || !existsSync(abs(f))) continue;
    const m = readFileSync(abs(f), 'utf8').match(/^\s*SITE_URL\s*=\s*["']?([^"'\r\n#]*)/m);
    if (m) siteUrl = m[1].trim();
  }
  if (!siteUrl) {
    warnings.push({
      group: 'Domínio',
      text: 'SITE_URL não definido. Na Vercel o build usa o domínio de produção do projeto. Defina SITE_URL se for usar domínio próprio.',
    });
  } else if (/seudominio/i.test(siteUrl)) {
    problems.push({ group: 'Domínio', where: 'SITE_URL', text: `ainda é o valor de exemplo (${siteUrl}).` });
  } else if (!/^https:\/\//.test(siteUrl)) {
    warnings.push({ group: 'Domínio', text: `SITE_URL deveria começar com https:// (atual: ${siteUrl}).` });
  }
}

// Relatório ---------------------------------------------------------------------
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

console.log('\nChecagem antes de publicar — Mês Resolvido\n');

const groups = [...new Set(problems.map((p) => p.group))];
for (const g of groups) {
  console.log(red(`✗ ${g}`));
  for (const p of problems.filter((x) => x.group === g)) {
    console.log(`  ${dim(p.where)}  ${p.text}`);
  }
  console.log('');
}
for (const w of warnings) {
  console.log(yellow(`! ${w.group}: `) + w.text + '\n');
}

console.log(dim('Revise também à mão: textos legais, prazo de garantia na Cakto (produto e adicional), checkout ativo e a Semana 1 real.') + '\n');

if (problems.length) {
  console.log(red(`${problems.length} pendência(s). Não publique ainda.\n`));
  process.exit(1);
}
console.log(green('Nenhuma pendência automática encontrada.\n'));
