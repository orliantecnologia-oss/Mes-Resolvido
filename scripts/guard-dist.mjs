#!/usr/bin/env node
/**
 * Trava de publicação: roda depois do `astro build` (npm run build, que é o que a Vercel usa).
 * Se o site gerado em dist/ tiver "PREENCHER" (em qualquer caixa) em HTML, JS, CSS, TXT ou XML,
 * o build falha e a Vercel não publica a versão nova: a anterior continua no ar.
 * Para testar localmente sem a trava, use `npx astro build`.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const exts = new Set(['.html', '.js', '.css', '.txt', '.xml', '.json', '.webmanifest', '.vtt']);
const hits = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (exts.has(path.extname(name).toLowerCase())) {
      const text = readFileSync(p, 'utf8');
      const re = /preencher/gi;
      let m;
      while ((m = re.exec(text))) {
        const around = text.slice(Math.max(0, m.index - 60), m.index + 60).replace(/\s+/g, ' ');
        hits.push(`${path.relative(dist, p)}: …${around}…`);
      }
    }
  }
}

walk(dist);
if (hits.length) {
  console.error(`\n✖ Trava de publicação: ${hits.length} ocorrência(s) de "PREENCHER" no site gerado.`);
  for (const h of hits.slice(0, 30)) console.error('  - ' + h);
  console.error('\nPreencha os dados reais em src/config/offer.ts (e semana1.ts) antes de publicar.\n');
  process.exit(1);
}
console.log('✔ Trava de publicação: nenhum "PREENCHER" no site gerado.');
